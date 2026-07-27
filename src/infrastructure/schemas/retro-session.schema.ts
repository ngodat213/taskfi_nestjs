import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type RetroSessionDocument = HydratedDocument<RetroSessionEntity>;

@Schema({ timestamps: true, collection: 'retro_sessions' })
export class RetroSessionEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'ProjectEntity',
    required: true,
    index: true,
  })
  project_id!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'SprintEntity', index: true })
  sprint_id?: Types.ObjectId;

  @Prop({ required: true })
  sprint_name!: string;

  @Prop()
  title?: string;

  @Prop({ type: Date, default: Date.now })
  date!: Date;

  @Prop({ type: Number, default: 5.0 })
  sentiment_score!: number;

  @Prop({ type: Number, default: 0 })
  total_points_completed!: number;

  @Prop({ type: Number, default: 0 })
  total_points_planned!: number;

  @Prop({
    type: String,
    enum: ['DRAFT', 'IN_PROGRESS', 'COMPLETED'],
    default: 'IN_PROGRESS',
  })
  status!: string;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  created_by_id!: Types.ObjectId;
}

export const RetroSessionSchema =
  SchemaFactory.createForClass(RetroSessionEntity);
