import { Injectable } from '@nestjs/common';

import { Comment } from '@/domain/model/comment';
import { ICommentRepository } from '@/domain/repositories/commentRepository.interface';
import { CommentMapper } from '@/infrastructure/mappers/comment.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class CommentSqlRepository implements ICommentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(comment: Comment): Promise<Comment> {
    const created = await this.prisma.comment.create({
      data: {
        issueId: comment.issueId,
        userId: comment.userId,
        body: comment.body,
      },
    });
    return CommentMapper.toDomain(created);
  }

  async findByIssueId(issueId: string): Promise<Comment[]> {
    const list = await this.prisma.comment.findMany({
      where: { issueId },
      orderBy: { createdAt: 'asc' },
    });
    return list.map((c) => CommentMapper.toDomain(c));
  }
}
