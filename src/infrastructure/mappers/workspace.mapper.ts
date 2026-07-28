import { Prisma } from '@prisma/client';

import { Workspace } from '@/domain/model/workspace';

export class WorkspaceMapper {
  static toDomain(
    raw: Prisma.WorkspaceGetPayload<Record<string, never>>,
  ): Workspace {
    const ws = new Workspace();
    ws.id = raw.id;
    ws.name = raw.name;
    ws.ownerId = raw.ownerId;
    ws.description = raw.description ?? undefined;
    ws.logoPublicId = raw.logoUrl ?? undefined;
    ws.createdAt = raw.createdAt;
    ws.updatedAt = raw.updatedAt;
    ws.deletedAt = raw.deletedAt ?? undefined;
    return ws;
  }
}
