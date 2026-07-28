import { Prisma } from '@prisma/client';

import { Sprint } from '@/domain/model/sprint';

export class SprintMapper {
  static toDomain(raw: Prisma.SprintGetPayload<Record<string, never>>): Sprint {
    const s = new Sprint();
    s.id = raw.id;
    s.boardId = raw.boardId;
    s.name = raw.name;
    s.goal = raw.goal ?? undefined;
    s.startDate = raw.startDate ?? undefined;
    s.endDate = raw.endDate ?? undefined;
    s.state = raw.status ?? 'future';
    s.createdAt = raw.createdAt;
    s.updatedAt = raw.updatedAt;
    return s;
  }
}
