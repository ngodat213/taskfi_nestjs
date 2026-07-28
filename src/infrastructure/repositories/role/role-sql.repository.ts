import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { Role } from '@/domain/model/role';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { RoleMapper } from '@/infrastructure/mappers/role.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class RoleSqlRepository implements IRoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(role: Role): Promise<Role> {
    const created = await this.prisma.role.create({
      data: RoleMapper.toPrismaCreateInput(role),
    });
    return RoleMapper.toDomain(created);
  }

  async findById(id: string): Promise<Role | null> {
    const role = await this.prisma.role.findFirst({
      where: { id, deletedAt: null },
    });
    return role ? RoleMapper.toDomain(role) : null;
  }

  async findByName(workspaceId: string, name: string): Promise<Role | null> {
    const role = await this.prisma.role.findFirst({
      where: { workspaceId, name, deletedAt: null },
    });
    return role ? RoleMapper.toDomain(role) : null;
  }

  async findByWorkspaceId(workspaceId: string): Promise<Role[]> {
    const list = await this.prisma.role.findMany({
      where: { workspaceId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((r) => RoleMapper.toDomain(r));
  }

  async findWithPagination(
    workspaceId: string,
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Role[]; total: number }> {
    const skip = (page - 1) * limit;
    const where: Prisma.RoleWhereInput = {
      workspaceId,
      deletedAt: null,
    };
    const trimmedSearch = search?.trim();
    if (trimmedSearch !== undefined && trimmedSearch.length > 0) {
      where.name = { contains: trimmedSearch };
    }

    const [data, total] = await Promise.all([
      this.prisma.role.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.role.count({ where }),
    ]);

    return {
      data: data.map((r) => RoleMapper.toDomain(r)),
      total,
    };
  }

  async update(role: Role): Promise<Role> {
    const updated = await this.prisma.role.update({
      where: { id: role.id },
      data: RoleMapper.toPrismaUpdateInput(role),
    });
    return RoleMapper.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    try {
      const updated = await this.prisma.role.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      return Boolean(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return false;
      }
      throw error;
    }
  }
}
