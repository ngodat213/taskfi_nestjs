import { Prisma } from '@prisma/client';

import { Team } from '@/domain/model/team';

export class TeamMapper {
  static toDomain(raw: Prisma.TeamGetPayload<Record<string, never>>): Team {
    const t = new Team();
    t.id = raw.id;
    t.workspaceId = raw.workspaceId;
    t.name = raw.name;
    t.description = raw.description ?? undefined;
    t.leadId = raw.leaderId ?? undefined;
    t.createdAt = raw.createdAt;
    t.updatedAt = raw.updatedAt;
    t.deletedAt = raw.deletedAt ?? undefined;
    return t;
  }
}
