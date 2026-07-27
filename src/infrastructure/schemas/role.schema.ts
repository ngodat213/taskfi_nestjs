import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type RoleDocument = HydratedDocument<RoleEntity>;

@Schema({ timestamps: true, collection: 'roles' })
export class RoleEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'WorkspaceEntity',
    required: true,
    index: true,
  })
  workspace_id!: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop({
    required: true,
    enum: ['workspace', 'project'],
    default: 'workspace',
  })
  scope!: 'workspace' | 'project';

  @Prop()
  description?: string;

  @Prop({ type: [String], default: [] })
  permissions?: string[];

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
  @Prop()
  deletedAt?: Date;
}

export const RoleSchema = SchemaFactory.createForClass(RoleEntity);
RoleSchema.index({ workspace_id: 1, name: 1 }, { unique: true });
