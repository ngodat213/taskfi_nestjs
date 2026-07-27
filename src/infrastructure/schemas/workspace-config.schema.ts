import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type WorkspaceConfigDocument = HydratedDocument<WorkspaceConfigEntity>;

@Schema({ _id: false })
export class StatusConfig {
  @Prop()
  id?: string;

  @Prop()
  key?: string;

  @Prop()
  no?: number;

  @Prop({ required: true })
  name!: string;

  @Prop()
  color?: string;

  @Prop({ required: true })
  category!: string; // e.g. 'TODO', 'IN_PROGRESS', 'DONE'

  @Prop({ default: false })
  isDefault?: boolean;
}

@Schema({ _id: false })
export class IssueTypeConfig {
  @Prop()
  id?: string;

  @Prop()
  key?: string;

  @Prop()
  no?: number;

  @Prop({ required: true })
  name!: string;

  @Prop()
  icon?: string;

  @Prop({ default: false })
  isSubtask?: boolean;

  @Prop({ default: false })
  isDefault?: boolean;
}

@Schema({ _id: false })
export class PriorityConfig {
  @Prop()
  id?: string;

  @Prop()
  key?: string;

  @Prop()
  no?: number;

  @Prop({ required: true })
  name!: string;

  @Prop()
  color?: string;

  @Prop()
  icon?: string;

  @Prop({ default: false })
  isDefault?: boolean;
}

@Schema({ _id: false })
export class LinkTypeConfig {
  @Prop({ required: true })
  type!: string;

  @Prop({ required: true })
  inverseType!: string;

  @Prop({ required: true })
  inwardLabel!: string;

  @Prop({ required: true })
  outwardLabel!: string;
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

  @Prop({ type: [PriorityConfig], default: [] })
  priorities?: PriorityConfig[];

  @Prop({ type: [LinkTypeConfig], default: [] })
  link_types?: LinkTypeConfig[];

  createdAt?: Date;
  updatedAt?: Date;
}

export const WorkspaceConfigSchema = SchemaFactory.createForClass(
  WorkspaceConfigEntity,
);
