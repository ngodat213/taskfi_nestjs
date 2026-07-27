import { HydratedDocument, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { UserStatus } from '@/domain/model/user';

export type UserDocument = HydratedDocument<UserEntity>;

@Schema({ timestamps: true, collection: 'users' })
export class UserEntity {
  @Prop({ type: Types.ObjectId, ref: 'TeamEntity', index: true })
  team_id?: Types.ObjectId;

  @Prop({ unique: true, sparse: true })
  username?: string;

  @Prop({ required: true, unique: true, index: true })
  email!: string;

  @Prop()
  password_hash?: string;

  @Prop({ default: false })
  is_email_verified?: boolean;

  @Prop()
  sso_provider?: string;

  @Prop()
  sso_id?: string;

  @Prop()
  full_name?: string;

  @Prop()
  display_name?: string;

  @Prop()
  avatar_public_id?: string;

  @Prop()
  job_title?: string;

  @Prop()
  department?: string;

  @Prop()
  timezone?: string;

  @Prop()
  locale?: string;

  @Prop({ default: false })
  mfa_enabled?: boolean;

  @Prop()
  mfa_secret?: string;

  @Prop({
    default: 'active',
    enum: ['active', 'suspended', 'pending', 'blocked', 'banned'],
  })
  status?: UserStatus;

  @Prop({ type: Object })
  preferences?: Record<string, unknown>;

  @Prop({ default: 'user', enum: ['superadmin', 'user'] })
  global_role?: string;

  @Prop({ type: [String], default: [] })
  fcm_tokens?: string[];

  @Prop()
  last_login_at?: Date;

  @Prop()
  deletedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(UserEntity);
