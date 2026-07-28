import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { RetroItem } from '@/domain/model/retro-item';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';
import { RetroMapper } from '@/infrastructure/mappers/retro.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class RetroItemSqlRepositoryImpl implements IRetroItemRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(item: RetroItem): Promise<RetroItem> {
    const created = await this.prisma.retroItem.create({
      data: {
        sessionId: item.sessionId,
        category: item.category,
        title: item.title,
        description: item.description,
        tags: item.tags
          ? (JSON.parse(JSON.stringify(item.tags)) as Prisma.InputJsonValue)
          : undefined,
        votesCount: item.votesCount ?? 0,
        completed: item.completed ?? false,
        assigneeId: item.assigneeId,
        dueDate: item.dueDate,
        createdById: item.createdById,
      },
    });
    return RetroMapper.itemToDomain(created);
  }

  async findById(id: string): Promise<RetroItem | null> {
    const item = await this.prisma.retroItem.findUnique({ where: { id } });
    return item ? RetroMapper.itemToDomain(item) : null;
  }

  async findBySessionId(
    sessionId: string,
    _userId?: string,
  ): Promise<RetroItem[]> {
    const list = await this.prisma.retroItem.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
    return list.map((ri) => RetroMapper.itemToDomain(ri));
  }

  async update(
    id: string,
    data: Partial<RetroItem>,
  ): Promise<RetroItem | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated = await this.prisma.retroItem.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        completed: data.completed,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate,
      },
    });
    return RetroMapper.itemToDomain(updated);
  }

  async incrementVotes(id: string, count: number): Promise<void> {
    await this.prisma.retroItem.update({
      where: { id },
      data: { votesCount: { increment: count } },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.retroItem.delete({ where: { id } });
  }
}
