import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { DepartmentMapper } from '@/infrastructure/mappers/department.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class DepartmentSqlRepository implements IDepartmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(department: Department): Promise<Department> {
    const created = await this.prisma.department.create({
      data: {
        workspaceId: department.workspaceId,
        name: department.name,
        description: department.description,
      },
    });
    return DepartmentMapper.toDomain(created);
  }

  async findById(id: string): Promise<Department | null> {
    const dept = await this.prisma.department.findFirst({
      where: { id, deletedAt: null },
    });
    return dept ? DepartmentMapper.toDomain(dept) : null;
  }

  async findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<Department[]> {
    const where: Prisma.DepartmentWhereInput = {
      workspaceId,
      deletedAt: null,
    };

    const trimmedSearch = search?.trim();
    if (trimmedSearch !== undefined && trimmedSearch.length > 0) {
      where.name = { contains: trimmedSearch };
    }

    const list = await this.prisma.department.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    return list.map((d) => DepartmentMapper.toDomain(d));
  }

  async update(
    id: string,
    department: Partial<Department>,
  ): Promise<Department | null> {
    try {
      const updated = await this.prisma.department.update({
        where: { id },
        data: {
          ...(department.name !== undefined && { name: department.name }),
          ...(department.description !== undefined && {
            description: department.description,
          }),
        },
      });
      return DepartmentMapper.toDomain(updated);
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
      await this.prisma.department.update({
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
