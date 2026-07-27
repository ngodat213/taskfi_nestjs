import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type RetroCommentDocument = HydratedDocument<RetroCommentEntity>;

@Schema({ timestamps: true, collection: 'retro_comments' })
export class RetroCommentEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'RetroItemEntity',
    required: true,
    index: true,
  })
  item_id!: Types.ObjectId;

  @Prop({ required: true })
  content!: string;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  author_id!: Types.ObjectId;
}

export const RetroCommentSchema =
  SchemaFactory.createForClass(RetroCommentEntity);
