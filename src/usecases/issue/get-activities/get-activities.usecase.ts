import { Injectable, NotFoundException } from '@nestjs/common';

import { AuditLog } from '@/domain/model/audit-log';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class GetActivitiesUseCases {
  constructor(
    private readonly auditLogRepository: IAuditLogRepository,
    private readonly issueRepository: IIssueRepository,
  ) {}

  async execute(issueId: string): Promise<AuditLog[]> {
    const issue = await this.issueRepository.findById(issueId);
    if (!issue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }

    return await this.auditLogRepository.findByIssueId(issueId);
  }
}
