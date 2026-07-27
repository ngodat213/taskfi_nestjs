import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { getInverseLinkType } from '@/domain/constants/issue-link-type';
import { AuditLog } from '@/domain/model/audit-log';
import { Issue } from '@/domain/model/issue';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class LinkIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly auditLogRepository: IAuditLogRepository,
  ) {}

  async execute(
    sourceIssueId: string,
    targetIssueId: string,
    type: string,
    userId: string,
  ): Promise<Issue> {
    if (sourceIssueId === targetIssueId) {
      throw new BadRequestException('issue.error.CANNOT_LINK_SELF');
    }

    const sourceIssue = await this.issueRepository.findById(sourceIssueId);
    if (!sourceIssue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }

    const targetIssue = await this.issueRepository.findById(targetIssueId);
    if (!targetIssue) {
      throw new NotFoundException('issue.error.TARGET_NOT_FOUND');
    }

    const inverseType = getInverseLinkType(type);

    // Bidirectional link addition
    await Promise.all([
      this.issueRepository.addLink(sourceIssueId, targetIssueId, type),
      this.issueRepository.addLink(targetIssueId, sourceIssueId, inverseType),
    ]);

    // Audit logs for both issues
    const auditLogSource = new AuditLog();
    auditLogSource.issueId = sourceIssueId;
    auditLogSource.userId = userId;
    auditLogSource.fieldChanged = 'links';
    auditLogSource.oldValue = '';
    auditLogSource.newValue = `Added link: ${type} ${targetIssue.issueKey}`;

    const auditLogTarget = new AuditLog();
    auditLogTarget.issueId = targetIssueId;
    auditLogTarget.userId = userId;
    auditLogTarget.fieldChanged = 'links';
    auditLogTarget.oldValue = '';
    auditLogTarget.newValue = `Added link: ${inverseType} ${sourceIssue.issueKey}`;

    await Promise.all([
      this.auditLogRepository.insert(auditLogSource),
      this.auditLogRepository.insert(auditLogTarget),
    ]);

    const updatedSource = await this.issueRepository.findById(sourceIssueId);
    return updatedSource!;
  }
}
