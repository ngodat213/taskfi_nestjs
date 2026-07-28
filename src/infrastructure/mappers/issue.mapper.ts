import { AutoMap, classes } from '@automapper/classes';
import {
  createMap,
  createMapper,
  forMember,
  mapWithArguments,
} from '@automapper/core';
import { Prisma } from '@prisma/client';

import {
  Issue,
  IssueAttachment,
  IssueLink,
  IssueUser,
} from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { parseMediaAsset } from '@/infrastructure/common/utils/media-asset.util';

export type RawIssueWithRelations = Prisma.IssueGetPayload<{
  include: {
    reporter: true;
    assignee: true;
  };
}>;

export type RawIssueWithProject = Prisma.IssueGetPayload<{
  include: {
    reporter: true;
    assignee: true;
    project: true;
  };
}>;

export class RawIssueEntity {
  @AutoMap() id!: string;
  @AutoMap() projectId!: string;
  @AutoMap() teamId?: string | null;
  @AutoMap() issueKey!: string;
  @AutoMap() type!: string;
  @AutoMap() parentId?: string | null;
  @AutoMap() sprintId?: string | null;
  @AutoMap() summary!: string;
  @AutoMap() description?: string | null;
  @AutoMap() status!: string;
  @AutoMap() reporterId!: string;
  @AutoMap() assigneeId?: string | null;
  @AutoMap() priority?: string | null;
  @AutoMap() storyPoints?: number | null;
  @AutoMap() originalEstimateSeconds?: number | null;
  @AutoMap() remainingEstimateSeconds?: number | null;
  @AutoMap() timeSpentSeconds?: number | null;
  @AutoMap() dueDate?: Date | null;
  @AutoMap() createdAt!: Date;
  @AutoMap() updatedAt!: Date;
  @AutoMap() deletedAt?: Date | null;
}

export const issueMapper = createMapper({
  strategyInitializer: classes(),
});

createMap(
  issueMapper,
  RawIssueEntity,
  Issue,
  forMember(
    (d) => d.reporter,
    mapWithArguments((s: RawIssueWithRelations, extraArgs) =>
      IssueMapper.mapUser(
        s.reporter,
        extraArgs.memberMap as Map<string, string> | undefined,
      ),
    ),
  ),
  forMember(
    (d) => d.assignee,
    mapWithArguments((s: RawIssueWithRelations, extraArgs) =>
      IssueMapper.mapUser(
        s.assignee,
        extraArgs.memberMap as Map<string, string> | undefined,
      ),
    ),
  ),
);

export interface IssueQueryFilters {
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
}

export class IssueMapper {
  static toPrismaWhereInput(
    projectId: string,
    filters?: IssueQueryFilters,
    workspaceConfig?: WorkspaceConfig | null,
  ): Prisma.IssueWhereInput {
    const where: Prisma.IssueWhereInput = { projectId, deletedAt: null };
    if (!filters) {
      return where;
    }

    const trimmedSearch = filters.search?.trim();
    if (trimmedSearch !== undefined && trimmedSearch.length > 0) {
      where.OR = [
        { summary: { contains: trimmedSearch } },
        { issueKey: { contains: trimmedSearch } },
      ];
    }

    const trimmedUserId = filters.userId?.trim();
    if (trimmedUserId !== undefined && trimmedUserId.length > 0) {
      where.OR = [{ assigneeId: trimmedUserId }, { reporterId: trimmedUserId }];
    }

    const stringFields = [
      'teamId',
      'assigneeId',
      'reporterId',
      'type',
      'status',
      'priority',
    ] as const;

    for (const field of stringFields) {
      const val = filters[field]?.trim();
      if (val !== undefined && val.length > 0) {
        (where as Record<string, unknown>)[field] = val;
      }
    }

    const configuredTypes = workspaceConfig?.issueTypes ?? [];

    const buildCaseVariants = (typeList: string[]): string[] => {
      const set = new Set<string>();
      for (const t of typeList) {
        set.add(t);
        set.add(t.toUpperCase());
        set.add(t.toLowerCase());
        set.add(t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
      }
      return Array.from(set);
    };

    const getParentsForType = (typeName: string): string[] => {
      const typeConfig = configuredTypes.find(
        (t) => t.name.toUpperCase() === typeName.toUpperCase(),
      );

      return typeConfig?.allowedParentTypes ?? [];
    };

    const getChildrenForType = (parentTypeName: string): string[] => {
      const children: string[] = [];
      const parentUpper = parentTypeName.toUpperCase();

      for (const t of configuredTypes) {
        const parents = getParentsForType(t.name);
        if (parents.some((p) => p.toUpperCase() === parentUpper)) {
          children.push(t.name);
        }
      }

      return children;
    };

    const trimmedChildType = filters.childType?.trim();
    if (trimmedChildType !== undefined && trimmedChildType.length > 0) {
      const allowedParents = getParentsForType(trimmedChildType);
      if (allowedParents.length === 0) {
        where.type = 'NONE';
      } else {
        where.type = { in: buildCaseVariants(allowedParents) };
      }
    }

    const trimmedParentType = filters.parentType?.trim();
    if (trimmedParentType !== undefined && trimmedParentType.length > 0) {
      const allowedChildren = getChildrenForType(trimmedParentType);
      if (allowedChildren.length === 0) {
        where.type = 'NONE';
      } else {
        where.type = { in: buildCaseVariants(allowedChildren) };
      }
    }

    if (filters.hasParent === true) {
      where.parentId = { not: null };
    } else if (filters.hasParent === false) {
      where.parentId = null;
    }

    return where;
  }

  static toPrismaCreateInput(issue: Issue): Prisma.IssueUncheckedCreateInput {
    return {
      projectId: issue.projectId,
      teamId: issue.teamId,
      issueKey: issue.issueKey,
      type: issue.type,
      parentId: issue.parentId,
      sprintId: issue.sprintId,
      summary: issue.summary,
      description: issue.description,
      status: issue.status,
      reporterId: issue.reporterId,
      assigneeId: issue.assigneeId,
      priority: issue.priority,
      storyPoints: issue.storyPoints,
      originalEstimateSeconds: issue.originalEstimateSeconds,
      remainingEstimateSeconds: issue.remainingEstimateSeconds,
      timeSpentSeconds: issue.timeSpentSeconds,
      customFields: issue.customFields
        ? (Object.fromEntries(
            issue.customFields.entries(),
          ) as Prisma.InputJsonValue)
        : undefined,
      dueDate: issue.dueDate,
    };
  }

  static toPrismaUpdateInput(
    updateData: Partial<Issue>,
  ): Prisma.IssueUncheckedUpdateInput {
    const data: Prisma.IssueUncheckedUpdateInput = {};

    const directFields: (keyof Issue)[] = [
      'summary',
      'description',
      'status',
      'type',
      'priority',
      'storyPoints',
      'originalEstimateSeconds',
      'remainingEstimateSeconds',
      'timeSpentSeconds',
      'dueDate',
    ];

    for (const field of directFields) {
      const val = updateData[field];
      if (val !== undefined) {
        (data as Record<string, unknown>)[field] = val;
      }
    }

    if (updateData.assigneeId !== undefined) {
      data.assigneeId = updateData.assigneeId || null;
    }
    if (updateData.teamId !== undefined) {
      data.teamId = updateData.teamId || null;
    }
    if (updateData.parentId !== undefined) {
      data.parentId =
        typeof updateData.parentId === 'string' &&
        updateData.parentId.length > 0
          ? updateData.parentId
          : null;
    }
    if (updateData.sprintId !== undefined) {
      data.sprintId =
        typeof updateData.sprintId === 'string' &&
        updateData.sprintId.length > 0
          ? updateData.sprintId
          : null;
    }

    if (
      updateData.customFields !== undefined &&
      updateData.customFields !== null
    ) {
      data.customFields = Object.fromEntries(
        updateData.customFields.entries(),
      ) as Prisma.InputJsonValue;
    }

    return data;
  }

  static mapUser(
    user:
      | {
          id: string;
          email?: string | null;
          fullName?: string | null;
          displayName?: string | null;
          avatarPublicId?: string | null;
        }
      | null
      | undefined,
    memberMap?: Map<string, string>,
  ): IssueUser | undefined {
    if (user === null || user === undefined) {
      return undefined;
    }
    const memberName = memberMap?.get(user.id);
    let name = '';
    if (typeof memberName === 'string' && memberName.length > 0) {
      name = memberName;
    } else if (
      typeof user.displayName === 'string' &&
      user.displayName.length > 0
    ) {
      name = user.displayName;
    } else if (typeof user.fullName === 'string' && user.fullName.length > 0) {
      name = user.fullName;
    } else if (typeof user.email === 'string') {
      name = user.email;
    }

    const rawAvatar = user.avatarPublicId ?? undefined;
    const avatar = parseMediaAsset(rawAvatar, user.id);

    return {
      id: user.id,
      name,
      email: user.email ?? undefined,
      avatarUrl: avatar?.fileUrl,
    };
  }

  static mapAttachment(raw: unknown): IssueAttachment | null {
    if (raw === null || raw === undefined || typeof raw !== 'object') {
      return null;
    }
    const record = raw as Record<string, unknown>;

    let uploaderId = '';
    if (typeof record.uploaderId === 'string') {
      uploaderId = record.uploaderId;
    } else if (typeof record.uploader_id === 'string') {
      uploaderId = record.uploader_id;
    }

    let rawPublicId = '';
    if (typeof record.publicId === 'string') {
      rawPublicId = record.publicId;
    } else if (typeof record.file_url === 'string') {
      rawPublicId = record.file_url;
    } else if (typeof record.fileUrl === 'string') {
      rawPublicId = record.fileUrl;
    }

    let originalName: string | undefined;
    if (typeof record.originalName === 'string') {
      originalName = record.originalName;
    } else if (typeof record.original_name === 'string') {
      originalName = record.original_name;
    }

    let fileSize: number | undefined;
    if (typeof record.fileSize === 'number') {
      fileSize = record.fileSize;
    } else if (typeof record.file_size === 'number') {
      fileSize = record.file_size;
    }

    const asset = parseMediaAsset(rawPublicId, uploaderId);
    if (!asset) {
      return null;
    }

    return {
      uploaderId,
      fileUrl: asset.fileUrl,
      publicId: asset.publicId,
      originalName,
      fileSize,
    };
  }

  static toDomain(
    raw: RawIssueWithRelations,
    memberMap?: Map<string, string>,
  ): Issue {
    const issue = issueMapper.map(
      raw as unknown as RawIssueEntity,
      RawIssueEntity,
      Issue,
      { extraArgs: () => ({ memberMap }) },
    );

    if (raw.customFields !== null && typeof raw.customFields === 'object') {
      issue.customFields = new Map(
        Object.entries(raw.customFields as Record<string, unknown>),
      );
    }
    issue.parentId = raw.parentId ?? null;
    issue.sprintId = raw.sprintId ?? undefined;
    issue.teamId = raw.teamId ?? undefined;
    issue.links = (raw.links as unknown as IssueLink[]) ?? [];

    const attachmentsRaw = (raw.attachments as unknown as unknown[]) ?? [];
    issue.attachments = attachmentsRaw
      .map((att) => this.mapAttachment(att))
      .filter((att): att is IssueAttachment => att !== null);

    return issue;
  }

  static toDomainWithDetails(
    raw: RawIssueWithProject,
    config?: WorkspaceConfig | null,
    memberMap?: Map<string, string>,
  ): {
    issue: Issue;
    project: Project;
    config: WorkspaceConfig;
  } {
    const issue = this.toDomain(raw, memberMap);

    let leadId: string | undefined;
    if (typeof raw.project.leadId === 'string') {
      leadId = raw.project.leadId;
    }

    let configWorkspaceId = raw.project.workspaceId;
    if (config?.workspaceId !== undefined && config.workspaceId.length > 0) {
      configWorkspaceId = config.workspaceId;
    }

    return {
      issue,
      project: {
        id: raw.project.id,
        workspaceId: raw.project.workspaceId,
        groupId: raw.project.groupId ?? '',
        name: raw.project.name,
        key: raw.project.key,
        leadId,
        createdAt: raw.project.createdAt,
        updatedAt: raw.project.updatedAt,
      },
      config: {
        workspaceId: configWorkspaceId,
        issueTypes: config?.issueTypes ?? [],
        statuses: config?.statuses ?? [],
        createdAt: config?.createdAt ?? new Date(),
        updatedAt: config?.updatedAt ?? new Date(),
      },
    };
  }
}
