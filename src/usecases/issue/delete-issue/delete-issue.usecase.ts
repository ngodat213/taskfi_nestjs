import { Injectable, NotFoundException } from '@nestjs/common';

import { AuditLog } from '@/domain/model/audit-log';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class DeleteIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly auditLogRepository: IAuditLogRepository,
  ) {}

  async execute(id: string, userId: string): Promise<void> {
    const issue = await this.issueRepository.findById(id);
    if (!issue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }
    await this.issueRepository.delete(id);

    const log = new AuditLog();
    log.issueId = id;
    log.userId = userId;
    log.fieldChanged = 'issue.deleted';
    log.oldValue = JSON.stringify(issue);
    log.newValue = '';
    await this.auditLogRepository.insert(log);
  }
}
