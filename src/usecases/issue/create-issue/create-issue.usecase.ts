import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AuditLog } from '@/domain/model/audit-log';
import { Issue } from '@/domain/model/issue';
import { Notification } from '@/domain/model/notification';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { IProjectMemberRepository } from '@/domain/repositories/projectMemberRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';

export interface CreateIssueData {
  summary: string;
  type: string;
  status: string;
  description?: string;
  assigneeId?: string;
  priority?: string;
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
    private readonly projectMemberRepository: IProjectMemberRepository,
    private readonly notificationRepository: INotificationRepository,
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

    const config = await this.workspaceConfigRepository.findByWorkspaceId(
      project.workspaceId,
    );
    if (!config) {
      throw new BadRequestException('workspace.error.CONFIG_NOT_FOUND');
    }

    // Validate type
    const isValidType =
      config.issueTypes?.some((t) => t.name === data.type) ?? false;
    if (!isValidType) {
      throw new BadRequestException('issue.error.TYPE_NOT_CONFIGURED');
    }

    // Validate status
    const isValidStatus =
      config.statuses?.some((s) => s.name === data.status) ?? false;
    if (!isValidStatus) {
      throw new BadRequestException('issue.error.STATUS_NOT_CONFIGURED');
    }

    // Validate assignee
    if (
      data.assigneeId !== undefined &&
      data.assigneeId !== null &&
      data.assigneeId !== ''
    ) {
      const isMember = await this.projectMemberRepository.findByProjectAndUser(
        projectId,
        data.assigneeId,
      );
      if (!isMember) {
        throw new BadRequestException('issue.error.ASSIGNEE_NOT_IN_PROJECT');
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

    const log = new AuditLog();
    log.issueId = createdIssue.id!;
    log.userId = userId;
    log.fieldChanged = 'issue.created';
    log.oldValue = '';
    log.newValue = JSON.stringify(data);
    await this.auditLogRepository.insert(log);

    // Create Notification if assignee is set and not the creator
    if (data.assigneeId !== null && data.assigneeId !== userId) {
      const notification = new Notification();
      notification.userId = data.assigneeId as string;
      notification.type = 'ISSUE_ASSIGNED';
      notification.title = 'New Task Assigned';
      notification.message = `You have been assigned to task: ${createdIssue.summary}`;
      notification.referenceId = createdIssue.id;
      notification.isRead = false;
      await this.notificationRepository.insert(notification);
    }

    return createdIssue;
  }
}
