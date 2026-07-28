import { Prisma } from '@prisma/client';

import { Project, ProjectType } from '@/domain/model/project';

export class ProjectMapper {
  static toDomain(
    raw: Prisma.ProjectGetPayload<Record<string, never>>,
  ): Project {
    const p = new Project();
    p.id = raw.id;
    p.workspaceId = raw.workspaceId;
    p.groupId = raw.groupId ?? '';
    p.key = raw.key;
    p.name = raw.name;
    p.projectType = (raw.projectType as ProjectType) ?? 'scrum';
    p.description = raw.description ?? undefined;
    p.logoPublicId = raw.logoPublicId ?? undefined;
    p.leadId = raw.leadId ?? undefined;
    p.teamIds = (raw.teamIds as unknown as string[]) ?? [];
    p.issueCount = raw.issueCount;
    p.createdAt = raw.createdAt;
    p.updatedAt = raw.updatedAt;
    p.deletedAt = raw.deletedAt ?? undefined;
    return p;
  }
}
