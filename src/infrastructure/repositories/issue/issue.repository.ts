import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Issue } from '@/domain/model/issue';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { IssueEntity } from '@/infrastructure/schemas/issue.schema';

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
      type: entity.type,
      parentId: entity.parent_id?.toString(),
      sprintId: entity.sprint_id?.toString(),
      summary: entity.summary,
      description: entity.description,
      status: entity.status,
      reporterId: entity.reporter_id.toString(),
      assigneeId: entity.assignee_id?.toString(),
      priority: entity.priority,
      storyPoints: entity.story_points,
      originalEstimateSeconds: entity.original_estimate_seconds,
      remainingEstimateSeconds: entity.remaining_estimate_seconds,
      timeSpentSeconds: entity.time_spent_seconds,
      customFields: entity.custom_fields,
      dueDate: entity.due_date,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async create(issue: Issue): Promise<Issue> {
    const created = new this.issueModel({
      project_id: issue.projectId,
      team_id: issue.teamId,
      issue_key: issue.issueKey,
      type: issue.type,
      parent_id: issue.parentId,
      sprint_id: issue.sprintId,
      summary: issue.summary,
      description: issue.description,
      status: issue.status,
      reporter_id: issue.reporterId,
      assignee_id: issue.assigneeId,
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
    },
  ): Promise<{ data: Issue[]; total: number }> {
    const filter: Record<string, unknown> = {
      project_id: projectId,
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
        filter.team_id = filters.teamId;
      }
      if (filters.assigneeId !== undefined && filters.assigneeId !== '') {
        filter.assignee_id = filters.assigneeId;
      }
      if (filters.reporterId !== undefined && filters.reporterId !== '') {
        filter.reporter_id = filters.reporterId;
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
    const updateData: Record<string, unknown> = {};
    if (issue.type !== undefined) {
      updateData.type = issue.type;
    }
    if (issue.summary !== undefined) {
      updateData.summary = issue.summary;
    }
    if (issue.description !== undefined) {
      updateData.description = issue.description;
    }
    if (issue.status !== undefined) {
      updateData.status = issue.status;
    }
    if (issue.assigneeId !== undefined) {
      updateData.assignee_id = issue.assigneeId;
    }
    if (issue.priority !== undefined) {
      updateData.priority = issue.priority;
    }

    const updated = await this.issueModel
      .findOneAndUpdate(
        { _id: id, deletedAt: null },
        { $set: updateData },
        { returnDocument: 'after' },
      )
      .exec();

    return updated ? this.mapToDomain(updated) : null;
  }

  async delete(id: string): Promise<void> {
    await this.issueModel
      .findByIdAndUpdate(id, { deletedAt: new Date() })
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
}
