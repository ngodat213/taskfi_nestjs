import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type CommentDocument = HydratedDocument<CommentEntity>;

@Schema({ timestamps: true, collection: 'comments' })
export class CommentEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'IssueEntity',
    required: true,
    index: true,
  })
  issue_id!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'UserEntity', required: true })
  user_id!: Types.ObjectId;

  @Prop({ required: true })
  body!: string;
}

export const CommentSchema = SchemaFactory.createForClass(CommentEntity);
