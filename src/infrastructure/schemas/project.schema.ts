import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type ProjectDocument = HydratedDocument<ProjectEntity>;

@Schema({ timestamps: true, collection: 'projects' })
export class ProjectEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'WorkspaceEntity',
    required: true,
    index: true,
  })
  workspace_id!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Group',
    required: true,
    index: true,
  })
  group_id!: Types.ObjectId;

  @Prop({ required: true, unique: true })
  key!: string; // e.g. TASKFI

  @Prop({ required: true })
  name!: string;

  @Prop()
  project_type?: string;

  @Prop()
  description?: string;

  @Prop()
  logo_public_id?: string;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity' })
  lead_id?: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'TeamEntity' }], default: [] })
  team_ids?: Types.ObjectId[];

  @Prop({ default: 0 })
  issue_count!: number;

  @Prop()
  deletedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ProjectSchema = SchemaFactory.createForClass(ProjectEntity);
