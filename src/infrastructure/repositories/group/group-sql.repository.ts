import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { GroupMapper } from '@/infrastructure/mappers/group.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class GroupSqlRepository implements IGroupRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(group: Group): Promise<Group> {
    const created = await this.prisma.group.create({
      data: {
        workspaceId: group.workspaceId,
        name: group.name,
        description: group.description,
        logoPublicId: group.logoPublicId,
      },
    });
    return GroupMapper.toDomain(created);
  }

  async findById(id: string): Promise<Group | null> {
    const group = await this.prisma.group.findFirst({
      where: { id, deletedAt: null },
    });
    return group ? GroupMapper.toDomain(group) : null;
  }

  async findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<Group[]> {
    const where: Prisma.GroupWhereInput = {
      workspaceId,
      deletedAt: null,
    };
    const trimmedSearch = search?.trim();
    if (trimmedSearch !== undefined && trimmedSearch.length > 0) {
      where.name = { contains: trimmedSearch };
    }

    const list = await this.prisma.group.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    return list.map((g) => GroupMapper.toDomain(g));
  }

  async update(id: string, group: Partial<Group>): Promise<Group | null> {
    const data = GroupMapper.toPrismaUpdateInput(group);

    try {
      const updated = await this.prisma.group.update({
        where: { id },
        data,
      });
      return GroupMapper.toDomain(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }
      throw error;
    }
  }

  async deleteById(id: string): Promise<void> {
    try {
      await this.prisma.group.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return;
      }
      throw error;
    }
  }
}
