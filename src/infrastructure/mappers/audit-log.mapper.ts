import { Prisma } from '@prisma/client';

import { AuditLog } from '@/domain/model/audit-log';

export class AuditLogMapper {
  static toDomain(
    raw: Prisma.AuditLogGetPayload<Record<string, never>>,
  ): AuditLog {
    const a = new AuditLog();
    a.id = raw.id;
    a.issueId = raw.issueId;
    a.userId = raw.userId;
    a.fieldChanged = raw.fieldChanged;
    a.oldValue = raw.oldValue ?? undefined;
    a.newValue = raw.newValue ?? undefined;
    a.createdAt = raw.createdAt;
    return a;
  }
}
