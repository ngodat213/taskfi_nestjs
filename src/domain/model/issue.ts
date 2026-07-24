export class Issue {
  id?: string;
  projectId!: string;
  teamId?: string;
  issueKey!: string;
  type!: string;
  parentId?: string | null;
  sprintId?: string;
  summary!: string;
  description?: string;
  status!: string;
  reporterId!: string;
  assigneeId?: string;
  priority?: string;
  storyPoints?: number;
  originalEstimateSeconds?: number;
  remainingEstimateSeconds?: number;
  timeSpentSeconds?: number;
  customFields?: Map<string, unknown>;
  dueDate?: Date;
  links?: unknown[];
  attachments?: unknown[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
