import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { isValidParent } from '@/domain/constants/issue-hierarchy';
import { AuditLog } from '@/domain/model/audit-log';
import { Issue } from '@/domain/model/issue';
import { Notification } from '@/domain/model/notification';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { UpdateIssueDto } from '@/infrastructure/controllers/issue/dto/request/update-issue.dto';

@Injectable()
export class UpdateIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly auditLogRepository: IAuditLogRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly projectRepository: IProjectRepository,
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(
    id: string,
    updateData: UpdateIssueDto,
    userId: string,
    projectId?: string,
  ): Promise<Issue> {
    const isStatusOrTypeUpdate =
      updateData.type !== undefined || updateData.status !== undefined;

    let existingIssue: Issue | null = null;
    let config: WorkspaceConfig | null = null;

    if (isStatusOrTypeUpdate) {
      const joinedData =
        await this.issueRepository.findIssueWithProjectAndConfig(id);
      if (!joinedData) {
        throw new NotFoundException('issue.error.NOT_FOUND');
      }
      existingIssue = joinedData.issue;
      config = joinedData.config;

      if (updateData.type !== undefined) {
        const isValidType =
          config.issueTypes?.some(
            (t) => t.name.toLowerCase() === updateData.type?.toLowerCase(),
          ) ?? false;
        if (!isValidType) {
          throw new BadRequestException('issue.error.TYPE_NOT_CONFIGURED');
        }
      }

      if (updateData.status !== undefined) {
        const isValidStatus =
          config.statuses?.some(
            (s) => s.name.toLowerCase() === updateData.status?.toLowerCase(),
          ) ?? false;
        if (!isValidStatus) {
          throw new BadRequestException('issue.error.STATUS_NOT_CONFIGURED');
        }
      }
    } else {
      existingIssue = await this.issueRepository.findById(id);
      if (!existingIssue) {
        throw new NotFoundException('issue.error.NOT_FOUND');
      }
    }

    if (projectId !== undefined && existingIssue.projectId !== projectId) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }

    // Changing Type when Issue has Children constraint (UP-07)
    if (
      updateData.type !== undefined &&
      updateData.type !== existingIssue.type
    ) {
      if (updateData.type.toLowerCase() === 'subtask') {
        const children = await this.issueRepository.findChildrenByIssueId(id);
        if (children.length > 0) {
          throw new BadRequestException(
            'issue.error.CANNOT_CHANGE_TYPE_HAS_CHILDREN',
          );
        }
      }
    }

    // Validate Hierarchy and Parent
    const newType =
      updateData.type !== undefined ? updateData.type : existingIssue.type;

    if (updateData.parentId !== undefined) {
      if (updateData.parentId === id) {
        throw new BadRequestException('issue.error.CANNOT_PARENT_SELF');
      }

      if (updateData.parentId !== null && updateData.parentId !== '') {
        const parentIssue = await this.issueRepository.findById(
          updateData.parentId,
        );
        if (!parentIssue) {
          throw new BadRequestException('issue.error.PARENT_NOT_FOUND');
        }
        if (parentIssue.projectId !== existingIssue.projectId) {
          throw new BadRequestException(
            'issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT',
          );
        }
        if (parentIssue.parentId === id) {
          throw new BadRequestException(
            'issue.error.CIRCULAR_PARENT_DEPENDENCY',
          );
        }
        if (!isValidParent(newType, parentIssue.type)) {
          throw new BadRequestException('issue.error.INVALID_PARENT_TYPE');
        }
      }
    }

    if (
      updateData.assigneeId !== undefined &&
      updateData.assigneeId !== null &&
      updateData.assigneeId !== ''
    ) {
      const project = await this.projectRepository.findById(
        existingIssue.projectId,
      );
      if (!project) {
        throw new NotFoundException('project.error.NOT_FOUND');
      }
      const isMember =
        await this.workspaceMemberRepository.findByWorkspaceAndUser(
          project.workspaceId,
          updateData.assigneeId,
        );
      if (!isMember) {
        throw new BadRequestException('issue.error.ASSIGNEE_NOT_IN_WORKSPACE');
      }
    }

    const updated = await this.issueRepository.update(
      id,
      updateData as unknown as Partial<Issue>,
    );
    if (!updated) {
      throw new BadRequestException('issue.error.UPDATE_FAILED');
    }

    // Offload Diff Audit Logs and Push Notifications to Async Background Worker
    Promise.all([
      (async (): Promise<void> => {
        const existingIssueRecord = existingIssue as unknown as Record<
          string,
          unknown
        >;
        for (const [key, value] of Object.entries(updateData)) {
          if (value === undefined || key === 'updatedAt') {
            continue;
          }
          const existingValue = existingIssueRecord[key];

          const formatValue = (val: unknown): string => {
            if (val === undefined || val === null) {
              return '';
            }
            if (typeof val === 'string') {
              return val;
            }
            if (
              typeof val === 'number' ||
              typeof val === 'boolean' ||
              typeof val === 'bigint'
            ) {
              return String(val);
            }
            return JSON.stringify(val);
          };

          const strVal = formatValue(value);
          const strExisting = formatValue(existingValue);

          if (strVal !== strExisting) {
            const log = new AuditLog();
            log.issueId = id;
            log.userId = userId;
            log.fieldChanged = key;
            log.oldValue = strExisting;
            log.newValue = strVal;

            await this.auditLogRepository.insert(log);
          }
        }
      })(),
      (async (): Promise<void> => {
        if (
          updateData.assigneeId !== undefined &&
          updateData.assigneeId !== null &&
          updateData.assigneeId !== existingIssue?.assigneeId
        ) {
          const notification = new Notification();
          notification.userId = updateData.assigneeId;
          notification.type = 'ISSUE_ASSIGNED';
          notification.title = 'Task Assigned';
          notification.message = `You have been assigned to task: ${existingIssue?.summary ?? ''}`;
          notification.referenceId = existingIssue?.id;
          notification.isRead = false;
          await this.notificationRepository.insert(notification);
        }

        if (
          updateData.status !== undefined &&
          updateData.status !== null &&
          updateData.status !== existingIssue?.status
        ) {
          const usersToNotify = new Set<string>();
          if (
            existingIssue?.reporterId !== undefined &&
            existingIssue.reporterId !== null &&
            existingIssue.reporterId !== userId
          ) {
            usersToNotify.add(existingIssue.reporterId);
          }
          if (
            existingIssue?.assigneeId !== undefined &&
            existingIssue.assigneeId !== null &&
            existingIssue.assigneeId !== userId
          ) {
            usersToNotify.add(existingIssue.assigneeId);
          }

          for (const targetUserId of usersToNotify) {
            const notification = new Notification();
            notification.userId = targetUserId;
            notification.type = 'ISSUE_STATUS_UPDATED';
            notification.title = 'Task Status Updated';
            notification.message = `Task "${existingIssue?.summary ?? ''}" status changed to ${updateData.status}`;
            notification.referenceId = existingIssue?.id;
            notification.isRead = false;
            await this.notificationRepository.insert(notification);
          }
        }
      })(),
    ]).catch((err: unknown) => {
      console.error('[UpdateIssueUseCase Async Background Worker Error]:', err);
    });

    return updated;
  }
}
