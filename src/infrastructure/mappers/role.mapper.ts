import { Prisma } from '@prisma/client';

import { Role } from '@/domain/model/role';

export class RoleMapper {
  static toDomain(raw: Prisma.RoleGetPayload<Record<string, never>>): Role {
    const r = new Role();
    r.id = raw.id;
    r.workspaceId = raw.workspaceId;
    r.name = raw.name;
    r.scope = (raw.scope as 'workspace' | 'project') ?? 'workspace';
    r.description = raw.description ?? undefined;
    r.permissions = (raw.permissions as unknown as string[]) ?? [];
    r.createdAt = raw.createdAt;
    r.updatedAt = raw.updatedAt;
    r.deletedAt = raw.deletedAt ?? undefined;
    return r;
  }

  static toPrismaCreateInput(role: Role): Prisma.RoleUncheckedCreateInput {
    return {
      workspaceId: role.workspaceId,
      name: role.name,
      scope: role.scope ?? 'workspace',
      description: role.description,
      permissions:
        Array.isArray(role.permissions) && role.permissions.length > 0
          ? (JSON.parse(
              JSON.stringify(role.permissions),
            ) as Prisma.InputJsonValue)
          : undefined,
    };
  }

  static toPrismaUpdateInput(role: Partial<Role>): Prisma.RoleUpdateInput {
    const data: Prisma.RoleUpdateInput = {};
    if (role.name !== undefined) {
      data.name = role.name;
    }
    if (role.scope !== undefined) {
      data.scope = role.scope;
    }
    if (role.description !== undefined) {
      data.description = role.description;
    }
    if (role.permissions !== undefined) {
      data.permissions =
        Array.isArray(role.permissions) && role.permissions.length > 0
          ? (JSON.parse(
              JSON.stringify(role.permissions),
            ) as Prisma.InputJsonValue)
          : undefined;
    }
    return data;
  }
}
