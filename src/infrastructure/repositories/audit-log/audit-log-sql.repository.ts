import { Injectable } from '@nestjs/common';

import { AuditLog } from '@/domain/model/audit-log';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { AuditLogMapper } from '@/infrastructure/mappers/audit-log.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class AuditLogSqlRepository implements IAuditLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(auditLog: AuditLog): Promise<AuditLog> {
    const created = await this.prisma.auditLog.create({
      data: {
        issueId: auditLog.issueId,
        userId: auditLog.userId,
        fieldChanged: auditLog.fieldChanged,
        oldValue: auditLog.oldValue,
        newValue: auditLog.newValue,
      },
    });
    return AuditLogMapper.toDomain(created);
  }

  async findByIssueId(issueId: string): Promise<AuditLog[]> {
    const list = await this.prisma.auditLog.findMany({
      where: { issueId },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((a) => AuditLogMapper.toDomain(a));
  }
}
