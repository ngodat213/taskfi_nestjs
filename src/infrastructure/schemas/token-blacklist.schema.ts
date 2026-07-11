import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type TokenBlacklistDocument = HydratedDocument<TokenBlacklistEntity>;

@Schema({ timestamps: true, collection: 'token_blacklists' })
export class TokenBlacklistEntity {
  @Prop({ required: true, unique: true, index: true })
  token!: string;

  @Prop({ required: true, type: Date, expires: 0 })
  expiresAt!: Date;
}

export const TokenBlacklistSchema =
  SchemaFactory.createForClass(TokenBlacklistEntity);
