import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type WorkspaceConfigDocument = HydratedDocument<WorkspaceConfigEntity>;

@Schema({ _id: false })
export class StatusConfig {
  @Prop({ required: true })
  name!: string;

  @Prop()
  color?: string;

  @Prop({ required: true })
  category!: string; // e.g. 'TODO', 'IN_PROGRESS', 'DONE'
}

@Schema({ _id: false })
export class IssueTypeConfig {
  @Prop({ required: true })
  name!: string;

  @Prop()
  icon?: string;
}

@Schema({ timestamps: true, collection: 'workspace_configs' })
export class WorkspaceConfigEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'WorkspaceEntity',
    required: true,
    unique: true,
  })
  workspace_id!: Types.ObjectId;

  @Prop({ type: [StatusConfig], default: [] })
  statuses?: StatusConfig[];

  @Prop({ type: [IssueTypeConfig], default: [] })
  issue_types?: IssueTypeConfig[];

  createdAt?: Date;
  updatedAt?: Date;
}

export const WorkspaceConfigSchema = SchemaFactory.createForClass(
  WorkspaceConfigEntity,
);
