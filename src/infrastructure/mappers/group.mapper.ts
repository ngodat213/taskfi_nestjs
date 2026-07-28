import { Prisma } from '@prisma/client';

import { Group } from '@/domain/model/group';

export class GroupMapper {
  static toDomain(raw: Prisma.GroupGetPayload<Record<string, never>>): Group {
    const g = new Group();
    g.id = raw.id;
    g.workspaceId = raw.workspaceId;
    g.name = raw.name;
    g.description = raw.description ?? undefined;
    g.logoPublicId = raw.logoPublicId ?? undefined;
    g.createdAt = raw.createdAt;
    g.updatedAt = raw.updatedAt;
    g.deletedAt = raw.deletedAt ?? undefined;
    return g;
  }

  static toPrismaUpdateInput(group: Partial<Group>): Prisma.GroupUpdateInput {
    const data: Prisma.GroupUpdateInput = {};
    if (group.name !== undefined) {
      data.name = group.name;
    }
    if (group.description !== undefined) {
      data.description = group.description;
    }
    if (group.logoPublicId !== undefined) {
      data.logoPublicId = group.logoPublicId;
    }
    return data;
  }
}
