import { AutoMap } from '@automapper/classes';

export type IssueType =
  'EPIC' | 'STORY' | 'TASK' | 'BUG' | 'SUBTASK' | (string & {});

export type IssueStatus =
  | 'BACKLOG'
  | 'TODO'
  | 'IN_PROGRESS'
  | 'IN_REVIEW'
  | 'DONE'
  | 'CANCELLED'
  | (string & {});

export type IssuePriority =
  'LOWEST' | 'LOW' | 'MEDIUM' | 'HIGH' | 'HIGHEST' | 'URGENT' | (string & {});

export type IssueLinkType =
  | 'blocks'
  | 'is_blocked_by'
  | 'relates_to'
  | 'duplicates'
  | 'is_duplicated_by'
  | 'clones'
  | 'is_cloned_by'
  | 'causes'
  | 'is_caused_by';

export interface IssueLink {
  targetIssueId: string;
  type: IssueLinkType;
}

export interface IssueAttachment {
  uploaderId: string;
  fileUrl: string;
  originalName?: string;
  publicId?: string;
  fileSize?: number;
}

export interface IssueUser {
  id: string;
  name?: string;
  email?: string;
  avatarUrl?: string;
  jobTitle?: string;
}

export class Issue {
  @AutoMap() id?: string;
  @AutoMap() projectId!: string;
  @AutoMap() teamId?: string;
  @AutoMap() issueKey!: string;
  @AutoMap() type!: IssueType;
  @AutoMap() parentId?: string | null;
  @AutoMap() sprintId?: string;
  @AutoMap() summary!: string;
  @AutoMap() description?: string;
  @AutoMap() status!: IssueStatus;
  @AutoMap() reporterId!: string;
  reporter?: IssueUser;
  @AutoMap() assigneeId?: string;
  assignee?: IssueUser;
  @AutoMap() priority?: IssuePriority;
  @AutoMap() storyPoints?: number;
  @AutoMap() originalEstimateSeconds?: number;
  @AutoMap() remainingEstimateSeconds?: number;
  @AutoMap() timeSpentSeconds?: number;
  customFields?: Map<string, unknown>;
  @AutoMap() dueDate?: Date;
  links?: IssueLink[];
  attachments?: IssueAttachment[];
  @AutoMap() createdAt?: Date;
  @AutoMap() updatedAt?: Date;
  @AutoMap() deletedAt?: Date;
}
