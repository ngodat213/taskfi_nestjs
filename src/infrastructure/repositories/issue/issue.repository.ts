import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { getValidParentTypes } from '@/domain/constants/issue-hierarchy';
import {
  Issue,
  IssueLinkType,
  IssuePriority,
  IssueStatus,
  IssueType,
} from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { IssueEntity } from '@/infrastructure/schemas/issue.schema';
import { ProjectDocument } from '@/infrastructure/schemas/project.schema';
import { WorkspaceConfigDocument } from '@/infrastructure/schemas/workspace-config.schema';

@Injectable()
export class IssueRepositoryImpl implements IIssueRepository {
  constructor(
    @InjectModel(IssueEntity.name)
    private readonly issueModel: Model<IssueEntity>,
  ) {}

  private mapToDomain(entity: IssueEntity & { _id: Types.ObjectId }): Issue {
    return {
      id: entity._id.toString(),
      projectId: entity.project_id.toString(),
      teamId: entity.team_id?.toString(),
      issueKey: entity.issue_key,
      type: entity.type as IssueType,
      parentId: entity.parent_id?.toString(),
      sprintId: entity.sprint_id?.toString(),
      summary: entity.summary,
      description: entity.description,
      status: entity.status as IssueStatus,
      reporterId: entity.reporter_id.toString(),
      assigneeId: entity.assignee_id?.toString(),
      priority: entity.priority as IssuePriority,
      storyPoints: entity.story_points,
      originalEstimateSeconds: entity.original_estimate_seconds,
      remainingEstimateSeconds: entity.remaining_estimate_seconds,
      timeSpentSeconds: entity.time_spent_seconds,
      customFields: entity.custom_fields,
      dueDate: entity.due_date,
      links: entity.links?.map((link) => ({
        targetIssueId: link.target_issue_id?.toString(),
        type: link.type as IssueLinkType,
      })),
      attachments: entity.attachments?.map((att) => ({
        uploaderId: att.uploader_id?.toString(),
        fileUrl: att.file_url,
        fileSize: att.file_size,
      })),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async create(issue: Issue): Promise<Issue> {
    const created = new this.issueModel({
      project_id: new Types.ObjectId(issue.projectId),
      team_id:
        issue.teamId !== undefined &&
        issue.teamId !== null &&
        issue.teamId !== ''
          ? new Types.ObjectId(issue.teamId)
          : undefined,
      issue_key: issue.issueKey,
      type: issue.type,
      parent_id:
        issue.parentId !== undefined &&
        issue.parentId !== null &&
        issue.parentId !== ''
          ? new Types.ObjectId(issue.parentId)
          : undefined,
      sprint_id:
        issue.sprintId !== undefined &&
        issue.sprintId !== null &&
        issue.sprintId !== ''
          ? new Types.ObjectId(issue.sprintId)
          : undefined,
      summary: issue.summary,
      description: issue.description,
      status: issue.status,
      reporter_id: new Types.ObjectId(issue.reporterId),
      assignee_id:
        issue.assigneeId !== undefined &&
        issue.assigneeId !== null &&
        issue.assigneeId !== ''
          ? new Types.ObjectId(issue.assigneeId)
          : undefined,
      priority: issue.priority,
      story_points: issue.storyPoints,
      original_estimate_seconds: issue.originalEstimateSeconds,
      remaining_estimate_seconds: issue.remainingEstimateSeconds,
      time_spent_seconds: issue.timeSpentSeconds,
      custom_fields: issue.customFields,
      due_date: issue.dueDate,
    });
    const saved = await created.save();
    return this.mapToDomain(saved);
  }

  async findById(id: string): Promise<Issue | null> {
    const issue = await this.issueModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return issue ? this.mapToDomain(issue) : null;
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
      issue: this.mapToDomain(issueData),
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
      .sort({ createdAt: -1 })
      .exec();
    return data.map((item) => this.mapToDomain(item));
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
      if (filters.type !== undefined && filters.type !== '') {
        filter.type = filters.type;
      }
      if (filters.status !== undefined && filters.status !== '') {
        filter.status = filters.status;
      }
      if (filters.priority !== undefined && filters.priority !== '') {
        filter.priority = filters.priority;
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
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.issueModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.mapToDomain(item)),
      total,
    };
  }

  async update(id: string, issue: Partial<Issue>): Promise<Issue | null> {
    const updatePayload: { $set: Record<string, unknown> } = { $set: {} };

    if (issue.type !== undefined) {
      updatePayload.$set.type = issue.type;
    }
    if (issue.summary !== undefined) {
      updatePayload.$set.summary = issue.summary;
    }
    if (issue.description !== undefined) {
      updatePayload.$set.description = issue.description;
    }
    if (issue.status !== undefined) {
      updatePayload.$set.status = issue.status;
    }
    if (issue.assigneeId !== undefined) {
      updatePayload.$set.assignee_id =
        issue.assigneeId !== null && issue.assigneeId !== ''
          ? new Types.ObjectId(issue.assigneeId)
          : null;
    }
    if (issue.priority !== undefined) {
      updatePayload.$set.priority = issue.priority;
    }
    if (issue.parentId !== undefined) {
      updatePayload.$set.parent_id =
        issue.parentId !== null && issue.parentId !== ''
          ? new Types.ObjectId(issue.parentId)
          : null;
    }
    if (issue.sprintId !== undefined) {
      updatePayload.$set.sprint_id =
        issue.sprintId !== null && issue.sprintId !== ''
          ? new Types.ObjectId(issue.sprintId)
          : null;
    }
    if (issue.teamId !== undefined) {
      updatePayload.$set.team_id =
        issue.teamId !== null && issue.teamId !== ''
          ? new Types.ObjectId(issue.teamId)
          : null;
    }
    if (issue.storyPoints !== undefined) {
      updatePayload.$set.story_points = issue.storyPoints;
    }
    if (issue.originalEstimateSeconds !== undefined) {
      updatePayload.$set.original_estimate_seconds =
        issue.originalEstimateSeconds;
    }
    if (issue.remainingEstimateSeconds !== undefined) {
      updatePayload.$set.remaining_estimate_seconds =
        issue.remainingEstimateSeconds;
    }
    if (issue.timeSpentSeconds !== undefined) {
      updatePayload.$set.time_spent_seconds = issue.timeSpentSeconds;
    }
    if (issue.dueDate !== undefined) {
      updatePayload.$set.due_date = issue.dueDate;
    }
    if (issue.attachments !== undefined) {
      updatePayload.$set.attachments = issue.attachments.map(
        (a: { uploaderId: string; fileUrl: string; fileSize?: number }) => ({
          uploader_id: new Types.ObjectId(a.uploaderId),
          file_url: a.fileUrl,
          file_size: a.fileSize,
        }),
      );
    }

    const updated = await this.issueModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), deletedAt: null },
        updatePayload,
        { new: true },
      )
      .exec();

    return updated ? this.mapToDomain(updated) : null;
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
