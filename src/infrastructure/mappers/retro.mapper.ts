import { Prisma } from '@prisma/client';

import { RetroComment } from '@/domain/model/retro-comment';
import { RetroItem } from '@/domain/model/retro-item';
import { RetroSession } from '@/domain/model/retro-session';
import { RetroVote } from '@/domain/model/retro-vote';

export class RetroMapper {
  static sessionToDomain(
    raw: Prisma.RetroSessionGetPayload<Record<string, never>>,
  ): RetroSession {
    const rs = new RetroSession();
    rs.id = raw.id;
    rs.projectId = raw.projectId;
    rs.sprintId = raw.sprintId ?? undefined;
    rs.sprintName = raw.sprintName;
    rs.title = raw.title ?? undefined;
    rs.date = raw.date;
    rs.sentimentScore = raw.sentimentScore;
    rs.totalPointsCompleted = raw.totalPointsCompleted;
    rs.totalPointsPlanned = raw.totalPointsPlanned;
    rs.status =
      (raw.status as 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED') ?? 'IN_PROGRESS';
    rs.createdById = raw.createdById;
    rs.createdAt = raw.createdAt;
    rs.updatedAt = raw.updatedAt;
    return rs;
  }

  static itemToDomain(
    raw: Prisma.RetroItemGetPayload<Record<string, never>>,
  ): RetroItem {
    const ri = new RetroItem();
    ri.id = raw.id;
    ri.sessionId = raw.sessionId;
    ri.category = raw.category as 'WENT_WELL' | 'TO_IMPROVE' | 'ACTION_ITEM';
    ri.title = raw.title;
    ri.description = raw.description ?? undefined;
    ri.tags = (raw.tags as unknown as string[]) ?? [];
    ri.votesCount = raw.votesCount;
    ri.completed = raw.completed ?? false;
    ri.assigneeId = raw.assigneeId ?? undefined;
    ri.dueDate = raw.dueDate ?? undefined;
    ri.createdById = raw.createdById;
    ri.createdAt = raw.createdAt;
    ri.updatedAt = raw.updatedAt;
    return ri;
  }

  static commentToDomain(
    raw: Prisma.RetroCommentGetPayload<Record<string, never>>,
  ): RetroComment {
    const rc = new RetroComment();
    rc.id = raw.id;
    rc.itemId = raw.itemId;
    rc.content = raw.body;
    rc.authorId = raw.createdById;
    rc.createdAt = raw.createdAt;
    rc.updatedAt = raw.updatedAt;
    return rc;
  }

  static voteToDomain(
    raw: Prisma.RetroVoteGetPayload<Record<string, never>>,
  ): RetroVote {
    const rv = new RetroVote();
    rv.id = raw.id;
    rv.itemId = raw.itemId;
    rv.userId = raw.userId;
    rv.createdAt = raw.createdAt;
    return rv;
  }
}
