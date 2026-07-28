import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';
import { EmploymentTypeMapper } from '@/infrastructure/mappers/employment-type.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class EmploymentTypeSqlRepository implements IEmploymentTypeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(employmentType: EmploymentType): Promise<EmploymentType> {
    const created = await this.prisma.employmentType.create({
      data: {
        workspaceId: employmentType.workspaceId,
        name: employmentType.name,
        description: employmentType.description,
      },
    });
    return EmploymentTypeMapper.toDomain(created);
  }

  async findById(id: string): Promise<EmploymentType | null> {
    const item = await this.prisma.employmentType.findFirst({
      where: { id, deletedAt: null },
    });
    return item ? EmploymentTypeMapper.toDomain(item) : null;
  }

  async findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<EmploymentType[]> {
    const where: Prisma.EmploymentTypeWhereInput = {
      workspaceId,
      deletedAt: null,
    };
    const trimmedSearch = search?.trim();
    if (trimmedSearch !== undefined && trimmedSearch.length > 0) {
      where.name = { contains: trimmedSearch };
    }

    const list = await this.prisma.employmentType.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    return list.map((e) => EmploymentTypeMapper.toDomain(e));
  }

  async update(
    id: string,
    employmentType: Partial<EmploymentType>,
  ): Promise<EmploymentType | null> {
    const data = EmploymentTypeMapper.toPrismaUpdateInput(employmentType);

    try {
      const updated = await this.prisma.employmentType.update({
        where: { id },
        data,
      });
      return EmploymentTypeMapper.toDomain(updated);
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
      await this.prisma.employmentType.update({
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
