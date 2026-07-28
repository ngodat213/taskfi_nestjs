import { Injectable } from '@nestjs/common';

import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class TokenBlacklistSqlRepository implements ITokenBlacklistRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(token: string, expiresAt: Date): Promise<void> {
    await this.prisma.tokenBlacklist.create({
      data: {
        token,
        expiresAt,
      },
    });
  }

  async isBlacklisted(token: string): Promise<boolean> {
    const item = await this.prisma.tokenBlacklist.findUnique({
      where: { token },
    });
    return Boolean(item);
  }
}
