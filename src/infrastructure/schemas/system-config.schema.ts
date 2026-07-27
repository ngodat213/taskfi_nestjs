import { Document, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'system_configs', timestamps: true })
export class SystemConfigEntity extends Document {
  @Prop({ type: String, required: true, unique: true })
  key!: string;

  @Prop({ type: SchemaTypes.Mixed, required: true })
  value!: Record<string, unknown>;

  @Prop({ type: String, required: false })
  description?: string;
}

export const SystemConfigSchema =
  SchemaFactory.createForClass(SystemConfigEntity);

SystemConfigSchema.index({ key: 1 });
