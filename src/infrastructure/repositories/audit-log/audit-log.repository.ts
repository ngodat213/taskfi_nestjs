import { HydratedDocument, Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { AuditLog } from '@/domain/model/audit-log';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { AuditLogEntity } from '@/infrastructure/schemas/audit-log.schema';

@Injectable()
export class AuditLogRepository implements IAuditLogRepository {
  constructor(
    @InjectModel(AuditLogEntity.name)
    private readonly auditLogModel: Model<AuditLogEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<AuditLogEntity>): AuditLog {
    const log = new AuditLog();
    log.id = entity._id.toString();
    log.issueId = entity.issue_id.toString();
    log.userId = entity.user_id.toString();
    log.fieldChanged = entity.field_changed;
    log.oldValue = entity.old_value;
    log.newValue = entity.new_value;
    log.createdAt = entity.get('createdAt') as Date;
    return log;
  }

  async insert(log: AuditLog): Promise<AuditLog> {
    const created = new this.auditLogModel({
      issue_id: log.issueId,
      user_id: log.userId,
      field_changed: log.fieldChanged,
      old_value: log.oldValue,
      new_value: log.newValue,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findByIssueId(issueId: string): Promise<AuditLog[]> {
    const logs = await this.auditLogModel
      .find({ issue_id: issueId })
      .sort({ createdAt: -1 })
      .exec();
    return logs.map((l) => this.toDomain(l));
  }
}
