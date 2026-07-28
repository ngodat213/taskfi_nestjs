import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { Project } from '@/domain/model/project';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { ProjectMapper } from '@/infrastructure/mappers/project.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class ProjectSqlRepository implements IProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(project: Project): Promise<Project> {
    const created = await this.prisma.project.create({
      data: {
        workspaceId: project.workspaceId,
        groupId: project.groupId,
        key: project.key,
        name: project.name,
        projectType: project.projectType,
        description: project.description,
        logoPublicId: project.logoPublicId,
        leadId: project.leadId,
      },
    });
    return ProjectMapper.toDomain(created);
  }

  async findByWorkspaceId(workspaceId: string): Promise<Project[]> {
    const list = await this.prisma.project.findMany({
      where: { workspaceId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((p) => ProjectMapper.toDomain(p));
  }

  async findByGroupId(groupId: string): Promise<Project[]> {
    const list = await this.prisma.project.findMany({
      where: { groupId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((p) => ProjectMapper.toDomain(p));
  }

  async findWithPagination(
    groupId: string,
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Project[]; total: number }> {
    const skip = (page - 1) * limit;
    const where: Prisma.ProjectWhereInput = {
      groupId,
      deletedAt: null,
    };
    if (typeof search === 'string' && search.length > 0) {
      where.OR = [
        { name: { contains: search } },
        { key: { contains: search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data: data.map((p) => ProjectMapper.toDomain(p)),
      total,
    };
  }

  async findById(id: string): Promise<Project | null> {
    const proj = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    return proj ? ProjectMapper.toDomain(proj) : null;
  }

  async findByKey(workspaceId: string, key: string): Promise<Project | null> {
    const proj = await this.prisma.project.findFirst({
      where: { workspaceId, key, deletedAt: null },
    });
    return proj ? ProjectMapper.toDomain(proj) : null;
  }

  async update(project: Project): Promise<Project> {
    const updated = await this.prisma.project.update({
      where: { id: project.id },
      data: {
        name: project.name,
        description: project.description,
        projectType: project.projectType,
        logoPublicId: project.logoPublicId,
        leadId: project.leadId,
      },
    });
    return ProjectMapper.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const updated = await this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return Boolean(updated);
  }

  async incrementIssueCount(projectId: string): Promise<number> {
    const updated = await this.prisma.project.update({
      where: { id: projectId },
      data: { issueCount: { increment: 1 } },
    });
    return updated.issueCount;
  }
}
