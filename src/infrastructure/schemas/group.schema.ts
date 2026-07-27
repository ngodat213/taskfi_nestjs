import { Document, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type GroupDocument = GroupEntity & Document;

@Schema({ timestamps: true, collection: 'groups' })
export class GroupEntity {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Workspace' })
  workspace_id!: Types.ObjectId;

  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String })
  description?: string;

  @Prop({ type: String })
  logo_public_id?: string;

  @Prop({ type: Date })
  deleted_at?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const GroupSchema = SchemaFactory.createForClass(GroupEntity);

// Indexes
GroupSchema.index({ workspace_id: 1 });
GroupSchema.index({ workspace_id: 1, name: 1 }, { unique: true });
