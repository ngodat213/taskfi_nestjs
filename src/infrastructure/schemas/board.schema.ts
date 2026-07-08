import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BoardDocument = HydratedDocument<BoardEntity>;

@Schema({ _id: false })
export class Column {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  order_index!: number;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'StatusEntity' }], default: [] })
  status_ids?: Types.ObjectId[];
}

@Schema({ timestamps: true, collection: 'boards' })
export class BoardEntity {
  @Prop({
    type: Types.ObjectId,
    ref: 'ProjectEntity',
    required: true,
    index: true,
  })
  project_id!: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop({ enum: ['scrum', 'kanban'] })
  type?: string;

  @Prop()
  filter_query?: string; // JQL

  @Prop({ type: [Column], default: [] })
  columns?: Column[];
}

export const BoardSchema = SchemaFactory.createForClass(BoardEntity);
