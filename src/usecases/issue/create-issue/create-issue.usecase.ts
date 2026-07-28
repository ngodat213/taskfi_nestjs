import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { isValidParent } from '@/domain/constants/issue-hierarchy';
import { AuditLog } from '@/domain/model/audit-log';
import {
  Issue,
  IssuePriority,
  IssueStatus,
  IssueType,
} from '@/domain/model/issue';
import { Notification } from '@/domain/model/notification';
import { IssueTypeConfig, StatusConfig } from '@/domain/model/workspace-config';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export interface CreateIssueData {
  summary: string;
  type: IssueType;
  status: IssueStatus;
  description?: string;
  assigneeId?: string;
  priority?: IssuePriority;
  parentId?: string;
  sprintId?: string;
  storyPoints?: number;
  originalEstimateSeconds?: number;
  remainingEstimateSeconds?: number;
  dueDate?: Date;
  links?: unknown[];
  attachments?: unknown[];
}

@Injectable()
export class CreateIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly projectRepository: IProjectRepository,
    private readonly auditLogRepository: IAuditLogRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly notificationRepository: INotificationRepository,
    private readonly systemConfigRepository: ISystemConfigRepository,
  ) {}

  async execute(
    userId: string,
    projectId: string,
    data: CreateIssueData,
  ): Promise<Issue> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundException('project.error.NOT_FOUND');
    }

    let config = await this.workspaceConfigRepository.findByWorkspaceId(
      project.workspaceId,
    );
    if (!config) {
      const systemConfig =
        await this.systemConfigRepository.findByKey('WORKSPACE_DEFAULTS');
      const configValue = systemConfig?.value as
        | {
            statuses?: StatusConfig[];
            issueTypes?: IssueTypeConfig[];
          }
        | undefined;
      const defaultStatuses = configValue?.statuses ?? [];
      const defaultIssueTypes = configValue?.issueTypes ?? [];

      config = await this.workspaceConfigRepository.createOrUpdate(
        project.workspaceId,
        {
          statuses: defaultStatuses,
          issueTypes: defaultIssueTypes,
        },
      );
    }

    // Validate type
    const normalizedType = data.type?.trim().toLowerCase();
    const isValidType =
      config.issueTypes?.some((t) => t.name.toLowerCase() === normalizedType) ??
      false;
    if (!isValidType) {
      throw new BadRequestException('issue.error.TYPE_NOT_CONFIGURED');
    }

    // Validate status
    const normalizedStatus = data.status?.trim().toLowerCase();
    const isValidStatus =
      config.statuses?.some((s) => s.name.toLowerCase() === normalizedStatus) ??
      false;
    if (!isValidStatus) {
      throw new BadRequestException('issue.error.STATUS_NOT_CONFIGURED');
    }

    if (data.parentId !== undefined && data.parentId !== null) {
      const parentIssue = await this.issueRepository.findById(data.parentId);
      if (!parentIssue) {
        throw new BadRequestException('issue.error.PARENT_NOT_FOUND');
      }
      if (parentIssue.projectId !== projectId) {
        throw new BadRequestException(
          'issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT',
        );
      }
      if (!isValidParent(data.type, parentIssue.type)) {
        throw new BadRequestException('issue.error.INVALID_PARENT_TYPE');
      }
    }

    // Validate assignee
    if (
      data.assigneeId !== undefined &&
      data.assigneeId !== null &&
      data.assigneeId !== ''
    ) {
      const isMember =
        await this.workspaceMemberRepository.findByWorkspaceAndUser(
          project.workspaceId,
          data.assigneeId,
        );
      if (!isMember) {
        throw new BadRequestException('issue.error.ASSIGNEE_NOT_IN_WORKSPACE');
      }
    }

    const issueCount =
      await this.projectRepository.incrementIssueCount(projectId);

    const issue = new Issue();
    issue.projectId = projectId;
    issue.reporterId = userId;
    issue.issueKey = `${project.key}-${issueCount}`;
    issue.summary = data.summary;
    issue.type = data.type;
    issue.status = data.status;
    Object.assign(issue, data);

    const createdIssue = await this.issueRepository.create(issue);

    // Offload Audit Log and Push Notification to Async Background Worker
    Promise.all([
      (async (): Promise<void> => {
        const log = new AuditLog();
        log.issueId = createdIssue.id!;
        log.userId = userId;
        log.fieldChanged = 'issue.created';
        log.oldValue = '';
        log.newValue = JSON.stringify(data);
        await this.auditLogRepository.insert(log);
      })(),
      (async (): Promise<void> => {
        if (
          data.assigneeId !== null &&
          data.assigneeId !== undefined &&
          data.assigneeId !== userId
        ) {
          const notification = new Notification();
          notification.userId = data.assigneeId;
          notification.type = 'ISSUE_ASSIGNED';
          notification.title = 'New Task Assigned';
          notification.message = `You have been assigned to task: ${createdIssue.summary}`;
          notification.referenceId = createdIssue.id;
          notification.isRead = false;
          await this.notificationRepository.insert(notification);
        }
      })(),
    ]).catch((err: unknown) => {
      console.error('[CreateIssueUseCase Async Background Worker Error]:', err);
    });

    return createdIssue;
  }
}
