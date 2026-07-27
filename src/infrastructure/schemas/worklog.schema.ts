import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type WorklogDocument = HydratedDocument<WorklogEntity>;

@Schema({ timestamps: true, collection: 'worklogs' })
export class WorklogEntity {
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
  time_spent_seconds!: number;

  @Prop()
  comment?: string;

  @Prop()
  started_at?: Date;
}

export const WorklogSchema = SchemaFactory.createForClass(WorklogEntity);
