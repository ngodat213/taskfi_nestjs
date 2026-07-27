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
    } else {
      existingIssue = await this.issueRepository.findById(id);
      if (!existingIssue) {
        throw new NotFoundException('issue.error.NOT_FOUND');
      }
    }

    // Validate Hierarchy
    const newType =
      updateData.type !== undefined ? updateData.type : existingIssue.type;
    const newParentId =
      updateData.parentId !== undefined
        ? updateData.parentId
        : existingIssue.parentId;

    if (
      newParentId !== null &&
      newParentId !== undefined &&
      newParentId !== ''
    ) {
      const parentIssue = await this.issueRepository.findById(newParentId);
      if (!parentIssue) {
        throw new BadRequestException('issue.error.PARENT_NOT_FOUND');
      }
      if (!isValidParent(newType, parentIssue.type)) {
        throw new BadRequestException('issue.error.INVALID_PARENT_TYPE');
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

    const auditLogs: Promise<AuditLog>[] = [];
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

        auditLogs.push(this.auditLogRepository.insert(log));
      }
    }

    // Handle Notifications concurrently
    const notifications: Promise<Notification>[] = [];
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
      notifications.push(this.notificationRepository.insert(notification));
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
        notifications.push(this.notificationRepository.insert(notification));
      }
    }

    return updated;
  }
}
