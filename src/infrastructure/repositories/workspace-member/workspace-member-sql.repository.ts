import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { WorkspaceMember } from '@/domain/model/workspaceMember';
import {
  IWorkspaceMemberRepository,
  MemberStatsDto,
} from '@/domain/repositories/workspaceMemberRepository.interface';
import { WorkspaceMemberMapper } from '@/infrastructure/mappers/workspace-member.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class WorkspaceMemberSqlRepository implements IWorkspaceMemberRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(member: WorkspaceMember): Promise<WorkspaceMember> {
    const created = await this.prisma.workspaceMember.create({
      data: {
        workspaceId: member.workspaceId,
        userId: member.userId,
        username: member.username,
        roleId: member.roleId,
        phone: member.phone,
        location: member.location,
        jobTitle: member.jobTitle,
        departmentId: member.departmentId,
        employmentTypeId: member.employmentTypeId,
        skills: member.skills,
        personalNote: member.personalNote,
        status: member.status ?? 'active',
      },
    });
    return WorkspaceMemberMapper.toDomain(created);
  }

  async findByWorkspaceId(workspaceId: string): Promise<WorkspaceMember[]> {
    const list = await this.prisma.workspaceMember.findMany({
      where: { workspaceId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((m) => WorkspaceMemberMapper.toDomain(m));
  }

  async findWithPagination(
    workspaceId: string,
    page: number,
    limit: number,
    search?: string,
    roleId?: string,
    departmentId?: string,
    employmentTypeId?: string,
  ): Promise<{ data: WorkspaceMember[]; total: number }> {
    const skip = (page - 1) * limit;
    const where: Prisma.WorkspaceMemberWhereInput = {
      workspaceId,
      deletedAt: null,
    };
    if (typeof search === 'string' && search.length > 0) {
      where.username = { contains: search };
    }
    if (typeof roleId === 'string' && roleId.length > 0) {
      where.roleId = roleId;
    }
    if (typeof departmentId === 'string' && departmentId.length > 0) {
      where.departmentId = departmentId;
    }
    if (typeof employmentTypeId === 'string' && employmentTypeId.length > 0) {
      where.employmentTypeId = employmentTypeId;
    }

    const [data, total] = await Promise.all([
      this.prisma.workspaceMember.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workspaceMember.count({ where }),
    ]);

    return {
      data: data.map((m) => WorkspaceMemberMapper.toDomain(m)),
      total,
    };
  }

  async findByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceMember | null> {
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });
    return member ? WorkspaceMemberMapper.toDomain(member) : null;
  }

  async findByUser(userId: string): Promise<WorkspaceMember[]> {
    const list = await this.prisma.workspaceMember.findMany({
      where: { userId, deletedAt: null },
    });
    return list.map((m) => WorkspaceMemberMapper.toDomain(m));
  }

  async findByRole(roleId: string): Promise<WorkspaceMember[]> {
    const list = await this.prisma.workspaceMember.findMany({
      where: { roleId, deletedAt: null },
    });
    return list.map((m) => WorkspaceMemberMapper.toDomain(m));
  }

  async update(
    workspaceId: string,
    userId: string,
    data: Partial<WorkspaceMember>,
  ): Promise<WorkspaceMember | null> {
    const existing = await this.findByWorkspaceAndUser(workspaceId, userId);
    if (!existing) {
      return null;
    }

    const updated = await this.prisma.workspaceMember.update({
      where: { workspaceId_userId: { workspaceId, userId } },
      data: {
        roleId: data.roleId,
        username: data.username,
        phone: data.phone,
        location: data.location,
        jobTitle: data.jobTitle,
        departmentId: data.departmentId,
        employmentTypeId: data.employmentTypeId,
        skills: data.skills,
        personalNote: data.personalNote,
        status: data.status,
      },
    });
    return WorkspaceMemberMapper.toDomain(updated);
  }

  async deleteByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<boolean> {
    const updated = await this.prisma.workspaceMember.update({
      where: { workspaceId_userId: { workspaceId, userId } },
      data: { deletedAt: new Date() },
    });
    return Boolean(updated);
  }

  async getMemberStats(workspaceId: string): Promise<MemberStatsDto> {
    const members = await this.prisma.workspaceMember.findMany({
      where: { workspaceId, deletedAt: null },
    });

    const total = members.length;
    const roleCounts: Record<string, number> = {};
    const deptCounts: Record<string, number> = {};
    const empCounts: Record<string, number> = {};

    for (const m of members) {
      if (typeof m.roleId === 'string' && m.roleId.length > 0) {
        roleCounts[m.roleId] = (roleCounts[m.roleId] ?? 0) + 1;
      }
      const deptKey = m.departmentId ?? 'unassigned';
      deptCounts[deptKey] = (deptCounts[deptKey] ?? 0) + 1;

      const empKey = m.employmentTypeId ?? 'unassigned';
      empCounts[empKey] = (empCounts[empKey] ?? 0) + 1;
    }

    return {
      total,
      byRole: Object.entries(roleCounts).map(([id, count]) => ({
        id,
        name: id,
        count,
      })),
      byDepartment: Object.entries(deptCounts).map(([id, count]) => ({
        id: id === 'unassigned' ? null : id,
        name: id,
        count,
      })),
      byEmploymentType: Object.entries(empCounts).map(([id, count]) => ({
        id: id === 'unassigned' ? null : id,
        name: id,
        count,
      })),
    };
  }
}
