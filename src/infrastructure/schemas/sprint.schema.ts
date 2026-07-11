import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type SprintDocument = HydratedDocument<SprintEntity>;

@Schema({ timestamps: true, collection: 'sprints' })
export class SprintEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'BoardEntity',
    required: true,
    index: true,
  })
  board_id!: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop()
  goal?: string;

  @Prop()
  start_date?: Date;

  @Prop()
  end_date?: Date;

  @Prop({ enum: ['future', 'active', 'closed'], default: 'future' })
  state?: string;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
}

export const SprintSchema = SchemaFactory.createForClass(SprintEntity);
