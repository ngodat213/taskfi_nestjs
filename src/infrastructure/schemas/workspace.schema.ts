import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type WorkspaceDocument = HydratedDocument<WorkspaceEntity>;

@Schema({ timestamps: true, collection: 'workspaces' })
export class WorkspaceEntity {
  @Prop({ required: true })
  name!: string;

  @Prop({ type: String, ref: 'UserEntity', required: true })
  ownerId!: string;

  @Prop()
  description?: string;

  @Prop()
  logo_public_id?: string;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
  @Prop()
  deletedAt?: Date;
}

export const WorkspaceSchema = SchemaFactory.createForClass(WorkspaceEntity);
