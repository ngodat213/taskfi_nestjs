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

@Injectable()
export class UpdateIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly projectRepository: IProjectRepository,
    private readonly auditLogRepository: IAuditLogRepository,
    private readonly projectMemberRepository: IProjectMemberRepository,
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(
    id: string,
    updateData: Partial<Issue>,
    userId: string,
  ): Promise<Issue> {
    const existingIssue = await this.issueRepository.findById(id);
    if (!existingIssue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }

    if (updateData.type !== undefined || updateData.status !== undefined) {
      const project = await this.projectRepository.findById(
        existingIssue.projectId,
      );
      if (!project) {
        throw new NotFoundException('project.error.NOT_FOUND');
      }

      const config = await this.workspaceConfigRepository.findByWorkspaceId(
        project.workspaceId,
      );
      if (!config) {
        throw new NotFoundException('workspace.error.CONFIG_NOT_FOUND');
      }

      if (updateData.type !== undefined) {
        const isValidType =
          config.issueTypes?.some((t) => t.name === updateData.type) ?? false;
        if (!isValidType) {
          throw new BadRequestException('issue.error.TYPE_NOT_CONFIGURED');
        }
      }

      if (updateData.status !== undefined) {
        const isValidStatus =
          config.statuses?.some((s) => s.name === updateData.status) ?? false;
        if (!isValidStatus) {
          throw new BadRequestException('issue.error.STATUS_NOT_CONFIGURED');
        }
      }
    }

    if (
      updateData.assigneeId !== undefined &&
      updateData.assigneeId !== null &&
      updateData.assigneeId !== ''
    ) {
      const isMember = await this.projectMemberRepository.findByProjectAndUser(
        existingIssue.projectId,
        updateData.assigneeId,
      );
      if (!isMember) {
        throw new BadRequestException('issue.error.ASSIGNEE_NOT_IN_PROJECT');
      }
    }

    const updated = await this.issueRepository.update(id, updateData);
    if (!updated) {
      throw new BadRequestException('issue.error.UPDATE_FAILED');
    }

    // Log activities
    const existingIssueRecord = existingIssue as unknown as Record<
      string,
      unknown
    >;
    for (const [key, value] of Object.entries(updateData)) {
      const existingValue = existingIssueRecord[key];
      if (key !== 'updatedAt' && value !== existingValue) {
        const log = new AuditLog();
        log.issueId = id;
        log.userId = userId;
        log.fieldChanged = key;

        if (existingValue !== undefined && existingValue !== null) {
          log.oldValue =
            typeof existingValue === 'object'
              ? JSON.stringify(existingValue)
              : `${existingValue as string}`;
        } else {
          log.oldValue = '';
        }

        if (value !== undefined && value !== null) {
          log.newValue =
            typeof value === 'object'
              ? JSON.stringify(value)
              : `${value as string}`;
        } else {
          log.newValue = '';
        }

        await this.auditLogRepository.insert(log);
      }
    }

    // Handle Notifications
    if (
      updateData.assigneeId !== null &&
      updateData.assigneeId !== existingIssue.assigneeId
    ) {
      const notification = new Notification();
      notification.userId = updateData.assigneeId as string;
      notification.type = 'ISSUE_ASSIGNED';
      notification.title = 'Task Assigned';
      notification.message = `You have been assigned to task: ${existingIssue.summary}`;
      notification.referenceId = existingIssue.id;
      notification.isRead = false;
      await this.notificationRepository.insert(notification);
    }

    if (
      updateData.status !== null &&
      updateData.status !== existingIssue.status
    ) {
      const usersToNotify = new Set<string>();
      if (
        existingIssue.reporterId !== null &&
        existingIssue.reporterId !== userId
      ) {
        usersToNotify.add(existingIssue.reporterId);
      }
      if (
        existingIssue.assigneeId !== null &&
        existingIssue.assigneeId !== userId
      ) {
        usersToNotify.add(existingIssue.assigneeId as string);
      }

      for (const targetUserId of usersToNotify) {
        const notification = new Notification();
        notification.userId = targetUserId;
        notification.type = 'ISSUE_STATUS_UPDATED';
        notification.title = 'Task Status Updated';
        notification.message = `Task '${existingIssue.summary}' status changed to ${updateData.status}`;
        notification.referenceId = existingIssue.id;
        notification.isRead = false;
        await this.notificationRepository.insert(notification);
      }
    }

    return updated;
  }
}
