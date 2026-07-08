import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type IssueTypeDocument = HydratedDocument<IssueTypeEntity>;

@Schema({ timestamps: true, collection: 'issue_types' })
export class IssueTypeEntity {
  @Prop({ type: Types.ObjectId, ref: 'ProjectEntity', index: true })
  project_id?: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop()
  icon_url?: string;

  @Prop({ type: Object })
  field_config?: Record<string, unknown>;
}

export const IssueTypeSchema = SchemaFactory.createForClass(IssueTypeEntity);
