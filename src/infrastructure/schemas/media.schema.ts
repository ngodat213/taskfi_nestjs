import { Document, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { UserEntity } from '@/infrastructure/schemas/user.schema';

export type MediaAssetDocument = MediaAsset & Document;

@Schema({ timestamps: true, collection: 'media_assets' })
export class MediaAsset {
  @Prop({ required: true, unique: true, index: true })
  publicId: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  resourceType: string;

  @Prop({ required: true })
  format: string;

  @Prop({ required: true })
  width: number;

  @Prop({ required: true })
  height: number;

  @Prop({ required: true })
  bytes: number;

  @Prop({ required: false })
  duration?: number;

  @Prop({ required: false })
  folder?: string;

  @Prop({ type: Types.ObjectId, ref: UserEntity.name, required: true })
  uploadedBy: Types.ObjectId;

  @Prop({ required: true, enum: ['PENDING', 'USED'], default: 'PENDING' })
  status: 'PENDING' | 'USED';

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
}

export const MediaAssetSchema = SchemaFactory.createForClass(MediaAsset);
