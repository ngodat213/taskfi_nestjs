import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type AuditLogDocument = HydratedDocument<AuditLogEntity>;

@Schema({ timestamps: true, collection: 'audit_logs' })
export class AuditLogEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'IssueEntity',
    required: true,
    index: true,
  })
  issue_id!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  user_id!: Types.ObjectId;

  @Prop({ required: true })
  field_changed!: string;

  @Prop()
  old_value?: string;

  @Prop()
  new_value?: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLogEntity);
