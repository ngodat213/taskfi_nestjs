import { AuditLog } from '@/domain/model/audit-log';

export interface IAuditLogRepository {
  insert(auditLog: AuditLog): Promise<AuditLog>;
  findByIssueId(issueId: string): Promise<AuditLog[]>;
}
