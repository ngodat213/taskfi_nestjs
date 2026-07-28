import { Prisma } from '@prisma/client';

import { Comment } from '@/domain/model/comment';

export class CommentMapper {
  static toDomain(
    raw: Prisma.CommentGetPayload<Record<string, never>>,
  ): Comment {
    const c = new Comment();
    c.id = raw.id;
    c.issueId = raw.issueId;
    c.userId = raw.userId;
    c.body = raw.body;
    c.createdAt = raw.createdAt;
    c.updatedAt = raw.updatedAt;
    return c;
  }
}
