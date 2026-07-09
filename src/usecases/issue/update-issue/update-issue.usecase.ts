import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { Issue } from '@/domain/model/issue';
import { AuditLog } from '@/domain/model/audit-log';

@Injectable()
export class UpdateIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly projectRepository: IProjectRepository,
    private readonly auditLogRepository: IAuditLogRepository,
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

    return updated;
  }
}
