import { Prisma } from '@prisma/client';

import { ProjectMember } from '@/domain/model/project-member';

export class ProjectMemberMapper {
  static toDomain(
    raw: Prisma.ProjectMemberGetPayload<Record<string, never>>,
  ): ProjectMember {
    const pm = new ProjectMember();
    pm.id = raw.id;
    pm.projectId = raw.projectId;
    pm.userId = raw.userId;
    pm.roleId = raw.roleId ?? '';
    pm.createdAt = raw.createdAt;
    pm.updatedAt = raw.updatedAt;
    pm.deletedAt = raw.deletedAt ?? undefined;
    return pm;
  }
}
