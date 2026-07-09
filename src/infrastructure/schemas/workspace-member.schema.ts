import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WorkspaceMemberDocument = HydratedDocument<WorkspaceMemberEntity>;

@Schema({ timestamps: true, collection: 'workspace_members' })
export class WorkspaceMemberEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'WorkspaceEntity',
    required: true,
    index: true,
  })
  workspace_id!: Types.ObjectId;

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
  @Prop()
  deletedAt?: Date;
}

export const WorkspaceMemberSchema = SchemaFactory.createForClass(
  WorkspaceMemberEntity,
);
WorkspaceMemberSchema.index({ workspace_id: 1, user_id: 1 }, { unique: true });
