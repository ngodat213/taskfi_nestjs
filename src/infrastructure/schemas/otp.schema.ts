import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type OtpDocument = HydratedDocument<OtpEntity>;

@Schema({ timestamps: true, collection: 'otps' })
export class OtpEntity {
  @Prop({ required: true, index: true })
  email!: string;

  @Prop({ required: true })
  otp!: string;

  @Prop({ required: true, enum: ['signup', 'forgot_password'] })
  type!: string;

  // TTL index: 5 minutes (300 seconds)
  @Prop({ type: Date, expires: 300, default: Date.now })
  createdAt?: Date;
}

export const OtpSchema = SchemaFactory.createForClass(OtpEntity);
