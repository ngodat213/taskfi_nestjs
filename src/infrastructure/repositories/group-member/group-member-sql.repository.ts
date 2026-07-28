import { Injectable } from '@nestjs/common';

import { GroupMember } from '@/domain/model/group-member';
import { IGroupMemberRepository } from '@/domain/repositories/groupMemberRepository.interface';
import { GroupMemberMapper } from '@/infrastructure/mappers/group-member.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class GroupMemberSqlRepository implements IGroupMemberRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(member: GroupMember): Promise<GroupMember> {
    const created = await this.prisma.groupMember.create({
      data: {
        groupId: member.groupId,
        userId: member.userId,
        roleId: member.roleId,
      },
    });
    return GroupMemberMapper.toDomain(created);
  }

  async findByGroup(groupId: string): Promise<GroupMember[]> {
    const list = await this.prisma.groupMember.findMany({
      where: { groupId, deletedAt: null },
    });
    return list.map((m) => GroupMemberMapper.toDomain(m));
  }

  async findByUser(userId: string): Promise<GroupMember[]> {
    const list = await this.prisma.groupMember.findMany({
      where: { userId, deletedAt: null },
    });
    return list.map((m) => GroupMemberMapper.toDomain(m));
  }

  async findByGroupAndUser(
    groupId: string,
    userId: string,
  ): Promise<GroupMember | null> {
    const member = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
    return member ? GroupMemberMapper.toDomain(member) : null;
  }

  async deleteByGroupAndUser(groupId: string, userId: string): Promise<void> {
    await this.prisma.groupMember.delete({
      where: { groupId_userId: { groupId, userId } },
    });
  }
}
