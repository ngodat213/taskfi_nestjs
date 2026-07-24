import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type GroupMemberDocument = HydratedDocument<GroupMemberEntity>;

@Schema({ timestamps: true, collection: 'group_members' })
export class GroupMemberEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'GroupEntity',
    required: true,
    index: true,
  })
  group_id!: Types.ObjectId;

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

export const GroupMemberSchema =
  SchemaFactory.createForClass(GroupMemberEntity);

// Compound index for unique group-user combination
GroupMemberSchema.index({ group_id: 1, user_id: 1 }, { unique: true });
