import { Prisma } from '@prisma/client';

import { GroupMember } from '@/domain/model/group-member';

export class GroupMemberMapper {
  static toDomain(
    raw: Prisma.GroupMemberGetPayload<Record<string, never>>,
  ): GroupMember {
    const gm = new GroupMember();
    gm.id = raw.id;
    gm.groupId = raw.groupId;
    gm.userId = raw.userId;
    gm.roleId = raw.roleId ?? '';
    gm.createdAt = raw.createdAt;
    gm.updatedAt = raw.updatedAt;
    gm.deletedAt = raw.deletedAt ?? undefined;
    return gm;
  }
}
