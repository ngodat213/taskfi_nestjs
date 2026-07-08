import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type StatusDocument = HydratedDocument<StatusEntity>;

@Schema({ timestamps: true, collection: 'statuses' })
export class StatusEntity {
  @Prop({ required: true })
  name!: string;

  @Prop({ enum: ['To Do', 'In Progress', 'Done'] })
  category?: string;
}

export const StatusSchema = SchemaFactory.createForClass(StatusEntity);
