import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type RetroVoteDocument = HydratedDocument<RetroVoteEntity>;

@Schema({ timestamps: true, collection: 'retro_votes' })
export class RetroVoteEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'RetroItemEntity',
    required: true,
    index: true,
  })
  item_id!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'UserEntity',
    required: true,
    index: true,
  })
  user_id!: Types.ObjectId;
}

export const RetroVoteSchema = SchemaFactory.createForClass(RetroVoteEntity);
RetroVoteSchema.index({ item_id: 1, user_id: 1 }, { unique: true });
