import { Injectable } from '@nestjs/common';

import { RetroComment } from '@/domain/model/retro-comment';
import { IRetroCommentRepository } from '@/domain/repositories/retroCommentRepository.interface';
import { RetroMapper } from '@/infrastructure/mappers/retro.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class RetroCommentSqlRepositoryImpl implements IRetroCommentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(comment: RetroComment): Promise<RetroComment> {
    const created = await this.prisma.retroComment.create({
      data: {
        itemId: comment.itemId,
        body: comment.content,
        createdById: comment.authorId,
      },
    });
    return RetroMapper.commentToDomain(created);
  }

  async findByItemId(itemId: string): Promise<RetroComment[]> {
    const list = await this.prisma.retroComment.findMany({
      where: { itemId },
      orderBy: { createdAt: 'asc' },
    });
    return list.map((rc) => RetroMapper.commentToDomain(rc));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.retroComment.delete({ where: { id } });
  }
}
