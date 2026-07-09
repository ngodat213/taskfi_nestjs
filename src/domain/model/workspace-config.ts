export class StatusConfig {
  name!: string;
  color?: string;
  category!: string;
}

export class IssueTypeConfig {
  name!: string;
  icon?: string;
}

export class WorkspaceConfig {
  workspaceId!: string;
  statuses?: StatusConfig[];
  issueTypes?: IssueTypeConfig[];
  createdAt?: Date;
  updatedAt?: Date;
}
