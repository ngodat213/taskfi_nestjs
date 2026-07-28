import { Injectable } from '@nestjs/common';

import { ProjectMember } from '@/domain/model/project-member';
import { IProjectMemberRepository } from '@/domain/repositories/projectMemberRepository.interface';
import { ProjectMemberMapper } from '@/infrastructure/mappers/project-member.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class ProjectMemberSqlRepository implements IProjectMemberRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(member: ProjectMember): Promise<ProjectMember> {
    const created = await this.prisma.projectMember.create({
      data: {
        projectId: member.projectId,
        userId: member.userId,
        roleId: member.roleId,
      },
    });
    return ProjectMemberMapper.toDomain(created);
  }

  async findById(id: string): Promise<ProjectMember | null> {
    const item = await this.prisma.projectMember.findFirst({
      where: { id, deletedAt: null },
    });
    return item ? ProjectMemberMapper.toDomain(item) : null;
  }

  async findByProjectAndUser(
    projectId: string,
    userId: string,
  ): Promise<ProjectMember | null> {
    const item = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    return item ? ProjectMemberMapper.toDomain(item) : null;
  }

  async findByProjectId(projectId: string): Promise<ProjectMember[]> {
    const list = await this.prisma.projectMember.findMany({
      where: { projectId, deletedAt: null },
    });
    return list.map((m) => ProjectMemberMapper.toDomain(m));
  }

  async findByUser(userId: string): Promise<ProjectMember[]> {
    const list = await this.prisma.projectMember.findMany({
      where: { userId, deletedAt: null },
    });
    return list.map((m) => ProjectMemberMapper.toDomain(m));
  }

  async updateRole(
    memberId: string,
    newRoleId: string,
  ): Promise<ProjectMember> {
    const updated = await this.prisma.projectMember.update({
      where: { id: memberId },
      data: { roleId: newRoleId },
    });
    return ProjectMemberMapper.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const updated = await this.prisma.projectMember.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return Boolean(updated);
  }

  async deleteByProjectId(projectId: string): Promise<boolean> {
    const res = await this.prisma.projectMember.updateMany({
      where: { projectId },
      data: { deletedAt: new Date() },
    });
    return res.count > 0;
  }
}
