import { Prisma } from '@prisma/client';

import { Department } from '@/domain/model/department';

export class DepartmentMapper {
  static toDomain(
    raw: Prisma.DepartmentGetPayload<Record<string, never>>,
  ): Department {
    const d = new Department();
    d.id = raw.id;
    d.workspaceId = raw.workspaceId;
    d.name = raw.name;
    d.description = raw.description ?? undefined;
    d.createdAt = raw.createdAt;
    d.updatedAt = raw.updatedAt;
    d.deletedAt = raw.deletedAt ?? undefined;
    return d;
  }
}
