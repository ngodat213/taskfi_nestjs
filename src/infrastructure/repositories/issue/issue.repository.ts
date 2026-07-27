import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { getValidParentTypes } from '@/domain/constants/issue-hierarchy';
import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { IssueMapper } from '@/infrastructure/mappers/issue.mapper';
import { IssueEntity } from '@/infrastructure/schemas/issue.schema';
import {
  ProjectDocument,
  ProjectEntity,
} from '@/infrastructure/schemas/project.schema';
import { WorkspaceConfigDocument } from '@/infrastructure/schemas/workspace-config.schema';
import { WorkspaceMemberEntity } from '@/infrastructure/schemas/workspace-member.schema';

@Injectable()
export class IssueRepositoryImpl implements IIssueRepository {
  constructor(
    @InjectModel(IssueEntity.name)
    private readonly issueModel: Model<IssueEntity>,
    @InjectModel(ProjectEntity.name)
    private readonly projectModel: Model<ProjectEntity>,
    @InjectModel(WorkspaceMemberEntity.name)
    private readonly workspaceMemberModel: Model<WorkspaceMemberEntity>,
  ) {}

  private getMemberMap(
    projectId: string | Types.ObjectId,
    userDocOrIds: unknown[],
  ): Promise<Map<string, string>> {
    return IssueMapper.getMemberMapForIssues(
      this.projectModel,
      this.workspaceMemberModel,
      projectId,
      userDocOrIds,
    );
  }

  async create(issue: Issue): Promise<Issue> {
    const payload = IssueMapper.toPersistence(issue);
    const created = new this.issueModel(payload);
    const saved = await created.save();
    await saved.populate(['reporter_id', 'assignee_id']);
    const userDocOrIds: unknown[] = [saved.reporter_id, saved.assignee_id];
    const memberMap = await this.getMemberMap(saved.project_id, userDocOrIds);
    return IssueMapper.toDomain(saved, memberMap);
  }

  async findById(id: string): Promise<Issue | null> {
    const issue = await this.issueModel
      .findOne({ _id: id, deletedAt: null })
      .populate('reporter_id')
      .populate('assignee_id')
      .lean()
      .exec();
    if (issue === null || issue === undefined) {
      return null;
    }
    const userDocOrIds: unknown[] = [issue.reporter_id, issue.assignee_id];
    const memberMap = await this.getMemberMap(issue.project_id, userDocOrIds);
    return IssueMapper.toDomain(issue, memberMap);
  }

  async findIssueWithProjectAndConfig(id: string): Promise<{
    issue: Issue;
    project: Project;
    config: WorkspaceConfig;
  } | null> {
    const result: (IssueEntity & {
      _id: Types.ObjectId;
      project: ProjectDocument;
      config?: WorkspaceConfigDocument;
    })[] = await this.issueModel.aggregate([
      { $match: { _id: new Types.ObjectId(id), deletedAt: null } },
      {
        $lookup: {
          from: 'projects',
          localField: 'project_id',
          foreignField: '_id',
          as: 'project',
        },
      },
      { $unwind: '$project' },
      {
        $lookup: {
          from: 'workspace_configs',
          localField: 'project.workspace_id',
          foreignField: 'workspace_id',
          as: 'config',
        },
      },
      { $unwind: { path: '$config', preserveNullAndEmptyArrays: true } },
    ]);

    if (!Array.isArray(result) || result.length === 0) {
      return null;
    }

    const issueData = result[0];
    const projectData = issueData.project;
    const configData = issueData.config;

    return {
      issue: IssueMapper.toDomain(issueData),
      project: {
        id: projectData._id.toString(),
        workspaceId: projectData.workspace_id.toString(),
        groupId: projectData.group_id?.toString() ?? '',
        name: projectData.name,
        key: projectData.key,
        leadId: projectData.lead_id?.toString(),
        createdAt: projectData.createdAt,
        updatedAt: projectData.updatedAt,
      },
      config: {
        id: configData?._id?.toString() ?? '',
        workspaceId:
          configData?.workspace_id?.toString() ??
          projectData.workspace_id.toString(),
        issueTypes: configData?.issue_types ?? [],
        statuses: configData?.statuses ?? [],
        createdAt: configData?.createdAt ?? new Date(),
        updatedAt: configData?.updatedAt ?? new Date(),
      } as WorkspaceConfig,
    };
  }

  async findChildrenByIssueId(issueId: string): Promise<Issue[]> {
    const filter: Record<string, unknown> = {
      deletedAt: null,
      $or: [{ parent_id: new Types.ObjectId(issueId) }, { parent_id: issueId }],
    };
    const data = await this.issueModel
      .find(filter)
      .populate('reporter_id')
      .populate('assignee_id')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return data.map((item) => IssueMapper.toDomain(item));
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
    },
  ): Promise<{ data: Issue[]; total: number }> {
    const filter: Record<string, unknown> = {
      project_id: new Types.ObjectId(projectId),
      deletedAt: null,
    };

    if (filters) {
      if (filters.search !== undefined && filters.search !== '') {
        filter['$or'] = [
          { summary: { $regex: filters.search, $options: 'i' } },
          { issue_key: { $regex: filters.search, $options: 'i' } },
        ];
      }
      if (filters.teamId !== undefined && filters.teamId !== '') {
        filter.team_id = new Types.ObjectId(filters.teamId);
      }
      if (filters.assigneeId !== undefined && filters.assigneeId !== '') {
        filter.assignee_id = new Types.ObjectId(filters.assigneeId);
      }
      if (filters.reporterId !== undefined && filters.reporterId !== '') {
        filter.reporter_id = new Types.ObjectId(filters.reporterId);
      }
      if (filters.userId !== undefined && filters.userId !== '') {
        const userObjId = new Types.ObjectId(filters.userId);
        const userFilter = [
          { assignee_id: userObjId },
          { reporter_id: userObjId },
        ];
        if (filter.$or !== undefined) {
          if (filter.$and === undefined) {
            filter.$and = [];
          }
          (filter.$and as Record<string, unknown>[]).push({ $or: userFilter });
        } else {
          filter.$or = userFilter;
        }
      }
      if (filters.type !== undefined && filters.type !== '') {
        filter.type = new RegExp('^' + filters.type.trim() + '$', 'i');
      }
      if (filters.status !== undefined && filters.status !== '') {
        filter.status = new RegExp('^' + filters.status.trim() + '$', 'i');
      }
      if (filters.priority !== undefined && filters.priority !== '') {
        filter.priority = new RegExp('^' + filters.priority.trim() + '$', 'i');
      }
      if (filters.hasParent !== undefined) {
        if (filters.hasParent === false) {
          filter.parent_id = null;
        } else {
          filter.parent_id = { $ne: null };
        }
      }
      if (filters.childType !== undefined && filters.childType !== '') {
        const validTypes = getValidParentTypes(filters.childType);
        if (validTypes.length > 0) {
          if (
            filter.type !== undefined &&
            filter.type !== null &&
            filter.type !== ''
          ) {
            if (!Array.isArray(filter.$and)) {
              filter.$and = [];
            }
            (filter.$and as Record<string, unknown>[]).push({
              type: {
                $in: validTypes.map((t) => new RegExp('^' + t + '$', 'i')),
              },
            });
          } else {
            filter.type = {
              $in: validTypes.map((t) => new RegExp('^' + t + '$', 'i')),
            };
          }
        } else {
          filter.type = { $in: [] };
        }
      }
    }
    const [data, total] = await Promise.all([
      this.issueModel
        .find(filter)
        .populate('reporter_id')
        .populate('assignee_id')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
      this.issueModel.countDocuments(filter).exec(),
    ]);

    const userDocOrIds: unknown[] = [];
    data.forEach((item) => {
      if (item.reporter_id !== null && item.reporter_id !== undefined) {
        userDocOrIds.push(item.reporter_id);
      }
      if (item.assignee_id !== null && item.assignee_id !== undefined) {
        userDocOrIds.push(item.assignee_id);
      }
    });

    const memberMap = await this.getMemberMap(projectId, userDocOrIds);

    return {
      data: data.map((item) => IssueMapper.toDomain(item, memberMap)),
      total,
    };
  }

  async update(id: string, issue: Partial<Issue>): Promise<Issue | null> {
    const setFields = IssueMapper.toUpdatePayload(issue);
    const updatePayload = { $set: setFields };

    const updated = await this.issueModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), deletedAt: null },
        updatePayload,
        { new: true },
      )
      .populate('reporter_id')
      .populate('assignee_id')
      .exec();

    if (updated === null || updated === undefined) {
      return null;
    }
    const userDocOrIds: unknown[] = [updated.reporter_id, updated.assignee_id];
    const memberMap = await this.getMemberMap(updated.project_id, userDocOrIds);

    return IssueMapper.toDomain(updated, memberMap);
  }

  async delete(id: string): Promise<void> {
    await this.issueModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
  }

  async getStatistics(
    projectId: string,
    filters?: {
      search?: string;
      teamId?: string;
      assigneeId?: string;
      reporterId?: string;
      type?: string;
      status?: string;
      priority?: string;
    },
  ): Promise<{
    types: { [key: string]: number };
    statuses: { [key: string]: number };
    priorities: { [key: string]: number };
  }> {
    const filter: Record<string, unknown> = {
      project_id: new Types.ObjectId(projectId),
      deletedAt: null,
    };

    if (filters) {
      if (filters.search !== undefined && filters.search !== '') {
        filter['$or'] = [
          { summary: { $regex: filters.search, $options: 'i' } },
          { issue_key: { $regex: filters.search, $options: 'i' } },
        ];
      }
      if (filters.teamId !== undefined && filters.teamId !== '') {
        filter.team_id = new Types.ObjectId(filters.teamId);
      }
      if (filters.assigneeId !== undefined && filters.assigneeId !== '') {
        filter.assignee_id = new Types.ObjectId(filters.assigneeId);
      }
      if (filters.reporterId !== undefined && filters.reporterId !== '') {
        filter.reporter_id = new Types.ObjectId(filters.reporterId);
      }
      if (filters.type !== undefined && filters.type !== '') {
        filter.type = filters.type;
      }
      if (filters.status !== undefined && filters.status !== '') {
        filter.status = filters.status;
      }
      if (filters.priority !== undefined && filters.priority !== '') {
        filter.priority = filters.priority;
      }
    }

    interface AggregateResult {
      types?: Array<{ _id: string; count: number }>;
      statuses?: Array<{ _id: string; count: number }>;
      priorities?: Array<{ _id: string; count: number }>;
    }

    const result = (await this.issueModel
      .aggregate([
        { $match: filter },
        {
          $facet: {
            types: [{ $group: { _id: '$type', count: { $sum: 1 } } }],
            statuses: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
            priorities: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
          },
        },
      ])
      .exec()) as AggregateResult[];

    const stats: AggregateResult = result[0] ?? {};
    const formatStats = (
      data: Array<{ _id: string; count: number }>,
    ): Record<string, number> =>
      data.reduce(
        (acc, curr) => {
          if (curr._id) {
            acc[curr._id] = curr.count;
          }
          return acc;
        },
        {} as Record<string, number>,
      );

    return {
      types: formatStats(stats.types ?? []),
      statuses: formatStats(stats.statuses ?? []),
      priorities: formatStats(stats.priorities ?? []),
    };
  }

  async addLink(
    sourceIssueId: string,
    targetIssueId: string,
    type: string,
  ): Promise<void> {
    const sourceObjId = new Types.ObjectId(sourceIssueId);
    const targetObjId = new Types.ObjectId(targetIssueId);

    await this.issueModel
      .updateOne(
        { _id: sourceObjId },
        { $pull: { links: { target_issue_id: targetObjId } } },
      )
      .exec();

    await this.issueModel
      .updateOne(
        { _id: sourceObjId },
        {
          $push: {
            links: {
              target_issue_id: targetObjId,
              type: type,
            },
          },
        },
      )
      .exec();
  }

  async removeLink(
    sourceIssueId: string,
    targetIssueId: string,
  ): Promise<void> {
    const sourceObjId = new Types.ObjectId(sourceIssueId);
    const targetObjId = new Types.ObjectId(targetIssueId);

    await this.issueModel
      .updateOne(
        { _id: sourceObjId },
        { $pull: { links: { target_issue_id: targetObjId } } },
      )
      .exec();
  }
}
