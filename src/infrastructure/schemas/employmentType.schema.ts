import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type EmploymentTypeDocument = HydratedDocument<EmploymentTypeEntity>;

@Schema({ timestamps: true, collection: 'employment_types' })
export class EmploymentTypeEntity {
  @Prop({ type: Types.ObjectId, ref: 'WorkspaceEntity', required: true })
  workspace_id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;

  @Prop({ type: Date, default: null })
  deletedAt?: Date | null;
}

export const EmploymentTypeSchema =
  SchemaFactory.createForClass(EmploymentTypeEntity);

// Compound index for uniqueness of employment type name within a workspace
EmploymentTypeSchema.index({ workspace_id: 1, name: 1 }, { unique: true });
