import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import {
  TokenBlacklistDocument,
  TokenBlacklistEntity,
} from '@/infrastructure/schemas/token-blacklist.schema';

@Injectable()
export class TokenBlacklistRepository implements ITokenBlacklistRepository {
  constructor(
    @InjectModel(TokenBlacklistEntity.name)
    private tokenModel: Model<TokenBlacklistDocument>,
  ) {}

  async insert(token: string, expiresAt: Date): Promise<void> {
    const blacklisted = new this.tokenModel({ token, expiresAt });
    await blacklisted.save();
  }

  async isBlacklisted(token: string): Promise<boolean> {
    const result = await this.tokenModel.exists({ token });
    return result !== null;
  }
}
