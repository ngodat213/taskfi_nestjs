import { Injectable } from '@nestjs/common';

import { RetroVote } from '@/domain/model/retro-vote';
import { IRetroVoteRepository } from '@/domain/repositories/retroVoteRepository.interface';
import { RetroMapper } from '@/infrastructure/mappers/retro.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class RetroVoteSqlRepositoryImpl implements IRetroVoteRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByItemAndUser(
    itemId: string,
    userId: string,
  ): Promise<RetroVote | null> {
    const item = await this.prisma.retroVote.findFirst({
      where: { itemId, userId },
    });
    return item ? RetroMapper.voteToDomain(item) : null;
  }

  async create(vote: RetroVote): Promise<RetroVote> {
    const created = await this.prisma.retroVote.create({
      data: {
        itemId: vote.itemId,
        userId: vote.userId,
      },
    });
    return RetroMapper.voteToDomain(created);
  }

  async delete(itemId: string, userId: string): Promise<void> {
    await this.prisma.retroVote.deleteMany({
      where: { itemId, userId },
    });
  }

  async findUserVotedItemIds(
    itemIds: string[],
    userId: string,
  ): Promise<string[]> {
    const votes = await this.prisma.retroVote.findMany({
      where: {
        userId,
        itemId: { in: itemIds },
      },
      select: { itemId: true },
    });
    return votes.map((v) => v.itemId);
  }
}
