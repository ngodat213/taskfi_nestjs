import { Prisma } from '@prisma/client';

import { WorkspaceMember } from '@/domain/model/workspaceMember';

export class WorkspaceMemberMapper {
  static toDomain(
    raw: Prisma.WorkspaceMemberGetPayload<Record<string, never>>,
  ): WorkspaceMember {
    const wm = new WorkspaceMember();
    wm.id = raw.id;
    wm.workspaceId = raw.workspaceId;
    wm.userId = raw.userId;
    wm.username = raw.username ?? undefined;
    wm.roleId = raw.roleId ?? '';
    wm.phone = raw.phone ?? undefined;
    wm.location = raw.location ?? undefined;
    wm.jobTitle = raw.jobTitle ?? undefined;
    wm.departmentId = raw.departmentId ?? undefined;
    wm.employmentTypeId = raw.employmentTypeId ?? undefined;
    wm.skills = raw.skills ?? undefined;
    wm.personalNote = raw.personalNote ?? undefined;
    wm.status = (raw.status as WorkspaceMember['status']) ?? 'active';
    wm.createdAt = raw.createdAt;
    wm.updatedAt = raw.updatedAt;
    wm.deletedAt = raw.deletedAt ?? undefined;
    return wm;
  }
}
