import { Model, Types } from 'mongoose';

import { Issue, IssueLinkType, IssueUser } from '@/domain/model/issue';
import { parseMediaAsset } from '@/infrastructure/common/utils/media-asset.util';
import { IssueEntity } from '@/infrastructure/schemas/issue.schema';
import { ProjectEntity } from '@/infrastructure/schemas/project.schema';
import { WorkspaceMemberEntity } from '@/infrastructure/schemas/workspace-member.schema';

export class IssueMapper {
  static async getMemberMapForIssues(
    projectModel: Model<ProjectEntity>,
    workspaceMemberModel: Model<WorkspaceMemberEntity>,
    projectId: string | Types.ObjectId,
    userDocOrIds: unknown[],
  ): Promise<Map<string, string>> {
    const memberMap = new Map<string, string>();
    if (projectId === null || projectId === undefined || projectId === '') {
      return memberMap;
    }
    try {
      const projIdObj = Types.ObjectId.isValid(projectId.toString())
        ? new Types.ObjectId(projectId.toString())
        : projectId;
      const project = await projectModel
        .findById(projIdObj)
        .select('workspace_id')
        .lean()
        .exec();
      if (
        project === null ||
        project === undefined ||
        project.workspace_id === null ||
        project.workspace_id === undefined
      ) {
        return memberMap;
      }

      const userIds = new Set<string>();
      for (const u of userDocOrIds) {
        if (u === null || u === undefined) {
          continue;
        }
        if (typeof u === 'string') {
          userIds.add(u);
        } else if (
          typeof u === 'object' &&
          '_id' in u &&
          u._id !== null &&
          u._id !== undefined
        ) {
          userIds.add((u._id as Types.ObjectId | string).toString());
        } else if (
          typeof u === 'object' &&
          'toString' in u &&
          typeof (u as { toString: () => string }).toString === 'function'
        ) {
          const str = (u as { toString(): string }).toString();
          if (str !== '[object Object]') {
            userIds.add(str);
          }
        }
      }

      if (userIds.size === 0) {
        return memberMap;
      }

      const wsId = project.workspace_id;
      const wsIdObj = Types.ObjectId.isValid(wsId.toString())
        ? new Types.ObjectId(wsId.toString())
        : wsId;

      const userObjectIds = Array.from(userIds)
        .filter((id) => Types.ObjectId.isValid(id))
        .map((id) => new Types.ObjectId(id));
      const userStrings = Array.from(userIds);

      const members = await workspaceMemberModel
        .find({
          workspace_id: { $in: [wsId, wsIdObj, wsId.toString()] },
          user_id: { $in: [...userObjectIds, ...userStrings] },
        })
        .select('user_id username')
        .lean()
        .exec();

      for (const m of members) {
        if (
          m.user_id !== null &&
          m.user_id !== undefined &&
          typeof m.username === 'string' &&
          m.username.length > 0
        ) {
          memberMap.set(m.user_id.toString(), m.username);
        }
      }
    } catch {
      // Fail silently and return empty map if error
    }
    return memberMap;
  }

  static mapUser(
    userDoc: unknown,
    memberMap?: Map<string, string>,
  ): IssueUser | undefined {
    if (
      userDoc === null ||
      userDoc === undefined ||
      typeof userDoc !== 'object'
    ) {
      return undefined;
    }
    const doc = userDoc as {
      _id?: Types.ObjectId | string;
      email?: string;
      username?: string;
      full_name?: string;
      display_name?: string;
      avatar_public_id?: string;
      job_title?: string;
    };
    if (doc._id === undefined || doc._id === null) {
      return undefined;
    }
    const id = doc._id.toString();
    const memberName = memberMap?.get(id);
    let name = '';
    if (typeof memberName === 'string' && memberName.length > 0) {
      name = memberName;
    } else if (typeof doc.username === 'string' && doc.username.length > 0) {
      name = doc.username;
    } else if (
      typeof doc.display_name === 'string' &&
      doc.display_name.length > 0
    ) {
      name = doc.display_name;
    } else if (typeof doc.full_name === 'string' && doc.full_name.length > 0) {
      name = doc.full_name;
    } else if (typeof doc.email === 'string') {
      name = doc.email;
    }

    const rawAvatar = doc.avatar_public_id;
    const avatar = parseMediaAsset(rawAvatar, id);

    return {
      id,
      name,
      email: doc.email,
      avatarUrl: avatar?.fileUrl,
      jobTitle: doc.job_title,
    };
  }

  static toDomain(
    entity: IssueEntity & { _id: Types.ObjectId },
    memberMap?: Map<string, string>,
  ): Issue {
    const rawReporter = entity.reporter_id as unknown as
      { _id?: Types.ObjectId } | Types.ObjectId | string | undefined;
    const rawAssignee = entity.assignee_id as unknown as
      { _id?: Types.ObjectId } | Types.ObjectId | string | undefined;

    let reporterId = '';
    if (rawReporter !== undefined && rawReporter !== null) {
      if (
        typeof rawReporter === 'object' &&
        '_id' in rawReporter &&
        rawReporter._id
      ) {
        reporterId = rawReporter._id.toString();
      } else if (
        typeof rawReporter === 'string' ||
        rawReporter instanceof Types.ObjectId
      ) {
        reporterId = rawReporter.toString();
      }
    }

    let assigneeId: string | undefined = undefined;
    if (rawAssignee !== undefined && rawAssignee !== null) {
      if (
        typeof rawAssignee === 'object' &&
        '_id' in rawAssignee &&
        rawAssignee._id
      ) {
        assigneeId = rawAssignee._id.toString();
      } else if (
        typeof rawAssignee === 'string' ||
        rawAssignee instanceof Types.ObjectId
      ) {
        assigneeId = rawAssignee.toString();
      }
    }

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
      reporterId,
      reporter: this.mapUser(entity.reporter_id, memberMap),
      assigneeId,
      assignee: this.mapUser(entity.assignee_id, memberMap),
      priority: entity.priority,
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
        originalName: att.original_name,
        publicId: att.public_id,
        fileSize: att.file_size,
      })),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  static toPersistence(issue: Issue): Partial<IssueEntity> {
    return {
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
      attachments: issue.attachments?.map((a) => ({
        uploader_id: new Types.ObjectId(a.uploaderId),
        file_url: a.fileUrl,
        original_name: a.originalName,
        public_id: a.publicId,
        file_size: a.fileSize,
      })),
    };
  }

  static toUpdatePayload(issue: Partial<Issue>): Record<string, unknown> {
    const setFields: Record<string, unknown> = {};

    if (issue.type !== undefined) {
      setFields.type = issue.type;
    }
    if (issue.summary !== undefined) {
      setFields.summary = issue.summary;
    }
    if (issue.description !== undefined) {
      setFields.description = issue.description;
    }
    if (issue.status !== undefined) {
      setFields.status = issue.status;
    }
    if (issue.assigneeId !== undefined) {
      setFields.assignee_id =
        issue.assigneeId !== null && issue.assigneeId !== ''
          ? new Types.ObjectId(issue.assigneeId)
          : null;
    }
    if (issue.priority !== undefined) {
      setFields.priority = issue.priority;
    }
    if (issue.parentId !== undefined) {
      setFields.parent_id =
        issue.parentId !== null && issue.parentId !== ''
          ? new Types.ObjectId(issue.parentId)
          : null;
    }
    if (issue.sprintId !== undefined) {
      setFields.sprint_id =
        issue.sprintId !== null && issue.sprintId !== ''
          ? new Types.ObjectId(issue.sprintId)
          : null;
    }
    if (issue.teamId !== undefined) {
      setFields.team_id =
        issue.teamId !== null && issue.teamId !== ''
          ? new Types.ObjectId(issue.teamId)
          : null;
    }
    if (issue.storyPoints !== undefined) {
      setFields.story_points = issue.storyPoints;
    }
    if (issue.originalEstimateSeconds !== undefined) {
      setFields.original_estimate_seconds = issue.originalEstimateSeconds;
    }
    if (issue.remainingEstimateSeconds !== undefined) {
      setFields.remaining_estimate_seconds = issue.remainingEstimateSeconds;
    }
    if (issue.timeSpentSeconds !== undefined) {
      setFields.time_spent_seconds = issue.timeSpentSeconds;
    }
    if (issue.dueDate !== undefined) {
      setFields.due_date = issue.dueDate;
    }
    if (issue.attachments !== undefined) {
      setFields.attachments = issue.attachments.map((a) => ({
        uploader_id: new Types.ObjectId(a.uploaderId),
        file_url: a.fileUrl,
        original_name: a.originalName,
        public_id: a.publicId,
        file_size: a.fileSize,
      }));
    }

    return setFields;
  }
}
