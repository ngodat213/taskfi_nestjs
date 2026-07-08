import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RoleDocument = HydratedDocument<RoleEntity>;

@Schema({ timestamps: true, collection: 'roles' })
export class RoleEntity {
  @Prop({ required: true, unique: true, index: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ type: [String], default: [] })
  permissions?: string[];
}

export const RoleSchema = SchemaFactory.createForClass(RoleEntity);
