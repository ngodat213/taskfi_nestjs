import mongoose, { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type IssueDocument = HydratedDocument<IssueEntity>;

@Schema({ _id: false })
class IssueLink {
  @Prop({ type: Types.ObjectId, ref: 'IssueEntity', required: true })
  target_issue_id!: Types.ObjectId;

  @Prop({ required: true })
  type!: string;
}

@Schema({ _id: false })
class Attachment {
  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  uploader_id!: Types.ObjectId;

  @Prop({ required: true })
  file_url!: string;

  @Prop()
  original_name?: string;

  @Prop()
  public_id?: string;

  @Prop()
  file_size?: number;
}

@Schema({ timestamps: true, collection: 'issues' })
export class IssueEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'ProjectEntity',
    required: true,
    index: true,
  })
  project_id!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'TeamEntity', index: true })
  team_id?: Types.ObjectId;

  @Prop({ required: true, unique: true })
  issue_key!: string; // e.g. TASKFI-123

  @Prop({ required: true })
  type!: string;

  @Prop({ type: Types.ObjectId, ref: 'IssueEntity' })
  parent_id?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'SprintEntity', index: true })
  sprint_id?: Types.ObjectId;

  @Prop({ required: true })
  summary!: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  status!: string;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  reporter_id!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity' })
  assignee_id?: Types.ObjectId;

  @Prop()
  priority?: string;

  @Prop()
  story_points?: number;

  @Prop()
  original_estimate_seconds?: number;

  @Prop()
  remaining_estimate_seconds?: number;

  @Prop({ default: 0 })
  time_spent_seconds?: number;

  @Prop({ type: Map, of: mongoose.Schema.Types.Mixed })
  custom_fields?: Map<string, unknown>;

  @Prop()
  due_date?: Date;

  @Prop({ type: [IssueLink], default: [] })
  links?: IssueLink[];

  @Prop({ type: [Attachment], default: [] })
  attachments?: Attachment[];

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;

  @Prop()
  deletedAt?: Date;
}

export const IssueSchema = SchemaFactory.createForClass(IssueEntity);

IssueSchema.index({ project_id: 1, deletedAt: 1, createdAt: -1 });
IssueSchema.index({ parent_id: 1, deletedAt: 1 });
IssueSchema.index({ assignee_id: 1, project_id: 1, deletedAt: 1 });
IssueSchema.index({ reporter_id: 1, project_id: 1, deletedAt: 1 });
