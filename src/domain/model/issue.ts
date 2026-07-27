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
  id?: string;
  projectId!: string;
  teamId?: string;
  issueKey!: string;
  type!: IssueType;
  parentId?: string | null;
  sprintId?: string;
  summary!: string;
  description?: string;
  status!: IssueStatus;
  reporterId!: string;
  reporter?: IssueUser;
  assigneeId?: string;
  assignee?: IssueUser;
  priority?: IssuePriority;
  storyPoints?: number;
  originalEstimateSeconds?: number;
  remainingEstimateSeconds?: number;
  timeSpentSeconds?: number;
  customFields?: Map<string, unknown>;
  dueDate?: Date;
  links?: IssueLink[];
  attachments?: IssueAttachment[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
