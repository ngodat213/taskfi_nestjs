import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type ProjectMemberDocument = HydratedDocument<ProjectMemberEntity>;

@Schema({ timestamps: true, collection: 'project_members' })
export class ProjectMemberEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'ProjectEntity',
    required: true,
    index: true,
  })
  project_id!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'UserEntity',
    required: true,
    index: true,
  })
  user_id!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'RoleEntity', required: true })
  role_id!: Types.ObjectId;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;

  @Prop({ type: Date, default: null })
  deletedAt?: Date;
}

export const ProjectMemberSchema =
  SchemaFactory.createForClass(ProjectMemberEntity);

// Compound index for unique project-user combination
ProjectMemberSchema.index({ project_id: 1, user_id: 1 }, { unique: true });
