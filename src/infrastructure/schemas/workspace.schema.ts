import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WorkspaceDocument = HydratedDocument<WorkspaceEntity>;

@Schema({ timestamps: true, collection: 'workspaces' })
export class WorkspaceEntity {
  @Prop({ required: true })
  name!: string;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  owner_id!: Types.ObjectId;

  @Prop()
  logo_url?: string;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
}

export const WorkspaceSchema = SchemaFactory.createForClass(WorkspaceEntity);
