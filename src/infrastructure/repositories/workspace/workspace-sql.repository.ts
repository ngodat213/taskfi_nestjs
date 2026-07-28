import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { Workspace } from '@/domain/model/workspace';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { WorkspaceMapper } from '@/infrastructure/mappers/workspace.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class WorkspaceSqlRepository implements IWorkspaceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(workspace: Workspace): Promise<Workspace> {
    const created = await this.prisma.workspace.create({
      data: {
        name: workspace.name,
        ownerId: workspace.ownerId,
        description: workspace.description,
        logoUrl: workspace.logoPublicId,
      },
    });
    return WorkspaceMapper.toDomain(created);
  }

  async findById(id: string): Promise<Workspace | null> {
    const ws = await this.prisma.workspace.findFirst({
      where: { id, deletedAt: null },
    });
    return ws ? WorkspaceMapper.toDomain(ws) : null;
  }

  async findByIdsWithPagination(
    ids: string[],
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Workspace[]; total: number }> {
    const skip = (page - 1) * limit;
    const where: Prisma.WorkspaceWhereInput = {
      id: { in: ids },
      deletedAt: null,
    };
    if (typeof search === 'string' && search.length > 0) {
      where.name = { contains: search };
    }

    const [data, total] = await Promise.all([
      this.prisma.workspace.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workspace.count({ where }),
    ]);

    return {
      data: data.map((w) => WorkspaceMapper.toDomain(w)),
      total,
    };
  }

  async findAll(): Promise<Workspace[]> {
    const list = await this.prisma.workspace.findMany({
      where: { deletedAt: null },
    });
    return list.map((w) => WorkspaceMapper.toDomain(w));
  }

  async update(workspace: Workspace): Promise<Workspace> {
    const updated = await this.prisma.workspace.update({
      where: { id: workspace.id },
      data: {
        name: workspace.name,
        description: workspace.description,
        logoUrl: workspace.logoPublicId,
      },
    });
    return WorkspaceMapper.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.prisma.workspace.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return Boolean(result);
  }
}
