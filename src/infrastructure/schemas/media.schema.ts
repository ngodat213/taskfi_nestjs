import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MediaDocument = HydratedDocument<MediaEntity>;

@Schema({ timestamps: true, collection: 'medias' })
export class MediaEntity {
  @Prop({ required: true, unique: true, index: true })
  url!: string;

  @Prop({ required: true })
  public_id!: string;

  @Prop({ required: true, enum: ['PENDING', 'USED'], default: 'PENDING' })
  status!: 'PENDING' | 'USED';

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  user_id!: Types.ObjectId;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
}

export const MediaSchema = SchemaFactory.createForClass(MediaEntity);
