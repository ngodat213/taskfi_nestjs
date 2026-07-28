import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import {
  IssueMapper,
  RawIssueWithProject,
} from '@/infrastructure/mappers/issue.mapper';
import { WorkspaceConfigMapper } from '@/infrastructure/mappers/workspace-config.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class IssueSqlRepositoryImpl implements IIssueRepository {
  private readonly defaultInclude = {
    reporter: true,
    assignee: true,
    project: true,
  } as const;

  constructor(private readonly prisma: PrismaService) {}

  private async getMemberMap(
    workspaceId: string,
    userIds: string[],
  ): Promise<Map<string, string>> {
    const memberMap = new Map<string, string>();
    if (workspaceId === '' || userIds.length === 0) {
      return memberMap;
    }

    const members = await this.prisma.workspaceMember.findMany({
      where: { workspaceId, userId: { in: userIds } },
      select: { userId: true, username: true },
    });

    for (const member of members) {
      if (typeof member.username === 'string' && member.username.length > 0) {
        memberMap.set(member.userId, member.username);
      }
    }
    return memberMap;
  }

  private async mapIssuesToDomain(
    rawList: RawIssueWithProject[],
  ): Promise<Issue[]> {
    if (rawList.length === 0) {
      return [];
    }

    const userIds = Array.from(
      new Set(
        rawList
          .flatMap((item) => [item.reporterId, item.assigneeId])
          .filter(
            (id): id is string => typeof id === 'string' && id.length > 0,
          ),
      ),
    );

    const workspaceId = rawList[0]?.project?.workspaceId ?? '';
    const memberMap = await this.getMemberMap(workspaceId, userIds);

    return rawList.map((item) => IssueMapper.toDomain(item, memberMap));
  }

  private async mapSingleIssueToDomain(
    raw: RawIssueWithProject | null,
  ): Promise<Issue | null> {
    if (raw === null || raw === undefined) {
      return null;
    }
    const [domainIssue] = await this.mapIssuesToDomain([raw]);
    return domainIssue ?? null;
  }

  async create(issue: Issue): Promise<Issue> {
    const created = await this.prisma.issue.create({
      data: IssueMapper.toPrismaCreateInput(issue),
      include: this.defaultInclude,
    });

    const domain = await this.mapSingleIssueToDomain(created);
    if (domain === null) {
      throw new Error('Failed to map created issue to domain');
    }
    return domain;
  }

  async findById(id: string): Promise<Issue | null> {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return null;
    }

    const issue = await this.prisma.issue.findFirst({
      where: { id, deletedAt: null },
      include: this.defaultInclude,
    });
    return this.mapSingleIssueToDomain(issue);
  }

  async findIssueWithProjectAndConfig(id: string): Promise<{
    issue: Issue;
    project: Project;
    config: WorkspaceConfig;
  } | null> {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return null;
    }

    const raw = await this.prisma.issue.findFirst({
      where: { id, deletedAt: null },
      include: this.defaultInclude,
    });
    if (raw === null || raw === undefined) {
      return null;
    }

    const config = await this.prisma.workspaceConfig.findFirst({
      where: { workspaceId: raw.project.workspaceId },
    });

    const userIds = [raw.reporterId, raw.assigneeId].filter(
      (uId): uId is string => typeof uId === 'string' && uId.length > 0,
    );
    const memberMap = await this.getMemberMap(raw.project.workspaceId, userIds);

    const domainConfig: WorkspaceConfig = {
      workspaceId: config?.workspaceId ?? raw.project.workspaceId,
      issueTypes:
        (config?.issueTypes as unknown as WorkspaceConfig['issueTypes']) ?? [],
      statuses:
        (config?.statuses as unknown as WorkspaceConfig['statuses']) ?? [],
      createdAt: config?.createdAt ?? new Date(),
      updatedAt: config?.updatedAt ?? new Date(),
    };

    return IssueMapper.toDomainWithDetails(raw, domainConfig, memberMap);
  }

  async findByProjectId(
    projectId: string,
    skip: number,
    limit: number,
    filters?: {
      search?: string;
      teamId?: string;
      assigneeId?: string;
      reporterId?: string;
      userId?: string;
      type?: string;
      status?: string;
      priority?: string;
      hasParent?: boolean;
      childType?: string;
      parentType?: string;
    },
  ): Promise<{ data: Issue[]; total: number }> {
    if (typeof projectId !== 'string' || projectId.trim().length === 0) {
      return { data: [], total: 0 };
    }

    let workspaceConfig: WorkspaceConfig | null = null;
    const hasChildTypeFilter =
      typeof filters?.childType === 'string' && filters.childType.length > 0;
    const hasParentTypeFilter =
      typeof filters?.parentType === 'string' && filters.parentType.length > 0;

    if (hasChildTypeFilter || hasParentTypeFilter) {
      const project = await this.prisma.project.findUnique({
        where: { id: projectId },
        select: { workspaceId: true },
      });
      if (
        typeof project?.workspaceId === 'string' &&
        project.workspaceId.length > 0
      ) {
        const rawConfig = await this.prisma.workspaceConfig.findFirst({
          where: { workspaceId: project.workspaceId },
        });
        if (rawConfig !== null) {
          workspaceConfig = WorkspaceConfigMapper.toDomain(rawConfig);
        }
      }
    }

    const where = IssueMapper.toPrismaWhereInput(
      projectId,
      filters,
      workspaceConfig,
    );

    const [rawList, total] = await Promise.all([
      this.prisma.issue.findMany({
        where,
        skip: Math.max(0, skip),
        take: Math.max(0, limit),
        orderBy: { createdAt: 'desc' },
        include: this.defaultInclude,
      }),
      this.prisma.issue.count({ where }),
    ]);

    const data = await this.mapIssuesToDomain(rawList);
    return { data, total };
  }

  async findChildrenByIssueId(issueId: string): Promise<Issue[]> {
    if (typeof issueId !== 'string' || issueId.trim().length === 0) {
      return [];
    }

    const list = await this.prisma.issue.findMany({
      where: { parentId: issueId, deletedAt: null },
      include: this.defaultInclude,
      orderBy: { createdAt: 'desc' },
    });
    return this.mapIssuesToDomain(list);
  }

  async getStatistics(projectId: string): Promise<{
    types: { [key: string]: number };
    statuses: { [key: string]: number };
    priorities: { [key: string]: number };
  }> {
    if (typeof projectId !== 'string' || projectId.trim().length === 0) {
      return { types: {}, statuses: {}, priorities: {} };
    }

    const issues = await this.prisma.issue.findMany({
      where: { projectId, deletedAt: null },
      select: { type: true, status: true, priority: true },
    });

    const types: Record<string, number> = {};
    const statuses: Record<string, number> = {};
    const priorities: Record<string, number> = {};

    for (const item of issues) {
      if (typeof item.type === 'string' && item.type.length > 0) {
        types[item.type] = (types[item.type] ?? 0) + 1;
      }
      if (typeof item.status === 'string' && item.status.length > 0) {
        statuses[item.status] = (statuses[item.status] ?? 0) + 1;
      }
      if (typeof item.priority === 'string' && item.priority.length > 0) {
        priorities[item.priority] = (priorities[item.priority] ?? 0) + 1;
      }
    }

    return { types, statuses, priorities };
  }

  async update(id: string, updateData: Partial<Issue>): Promise<Issue | null> {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return null;
    }

    try {
      const updated = await this.prisma.issue.update({
        where: { id },
        data: IssueMapper.toPrismaUpdateInput(updateData),
        include: this.defaultInclude,
      });

      return this.mapSingleIssueToDomain(updated);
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

  private async updateLinks(
    issueId: string,
    transformFn: (
      links: { targetIssueId: string; type: string }[],
    ) => { targetIssueId: string; type: string }[],
  ): Promise<void> {
    if (typeof issueId !== 'string' || issueId.trim().length === 0) {
      return;
    }

    const issue = await this.prisma.issue.findUnique({
      where: { id: issueId },
      select: { links: true },
    });
    if (issue === null || issue === undefined) {
      return;
    }

    const currentLinks = Array.isArray(issue.links)
      ? (issue.links as unknown as { targetIssueId: string; type: string }[])
      : [];

    const newLinks = transformFn(currentLinks);
    if (newLinks === currentLinks) {
      return;
    }

    await this.prisma.issue.update({
      where: { id: issueId },
      data: { links: newLinks },
    });
  }

  async addLink(
    sourceIssueId: string,
    targetIssueId: string,
    type: string,
  ): Promise<void> {
    return this.updateLinks(sourceIssueId, (links) => {
      const exists = links.some(
        (l) => l.targetIssueId === targetIssueId && l.type === type,
      );
      if (exists) {
        return links;
      }
      return [...links, { targetIssueId, type }];
    });
  }

  async removeLink(
    sourceIssueId: string,
    targetIssueId: string,
  ): Promise<void> {
    return this.updateLinks(sourceIssueId, (links) =>
      links.filter((l) => l.targetIssueId !== targetIssueId),
    );
  }

  async delete(id: string): Promise<void> {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return;
    }

    try {
      await this.prisma.issue.update({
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
