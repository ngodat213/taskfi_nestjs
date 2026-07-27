import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type RetroItemDocument = HydratedDocument<RetroItemEntity>;

@Schema({ timestamps: true, collection: 'retro_items' })
export class RetroItemEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'RetroSessionEntity',
    required: true,
    index: true,
  })
  session_id!: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['WENT_WELL', 'TO_IMPROVE', 'ACTION_ITEM'],
    required: true,
  })
  category!: string;

  @Prop({ required: true })
  title!: string;

  @Prop()
  description?: string;

  @Prop({ type: [String], default: [] })
  tags?: string[];

  @Prop({ type: Number, default: 0 })
  votes_count!: number;

  @Prop({ type: Boolean, default: false })
  completed?: boolean;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity' })
  assignee_id?: Types.ObjectId;

  @Prop({ type: Date })
  due_date?: Date;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  created_by_id!: Types.ObjectId;
}

export const RetroItemSchema = SchemaFactory.createForClass(RetroItemEntity);
