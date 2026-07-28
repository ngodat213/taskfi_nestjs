export class StatusConfig {
  id?: string;
  key?: string;
  no?: number;
  name!: string;
  color?: string;
  category!: string;
  isDefault?: boolean;
}

export class IssueTypeConfig {
  id?: string;
  key?: string;
  no?: number;
  name!: string;
  icon?: string;
  isSubtask?: boolean;
  isDefault?: boolean;
  allowedParentTypes?: string[];
}

export class PriorityConfig {
  id?: string;
  key?: string;
  no?: number;
  name!: string;
  color?: string;
  icon?: string;
  isDefault?: boolean;
}

export class LinkTypeConfig {
  type!: string;
  inverseType!: string;
  inwardLabel!: string;
  outwardLabel!: string;
}

export class WorkspaceConfig {
  workspaceId!: string;
  statuses?: StatusConfig[];
  issueTypes?: IssueTypeConfig[];
  priorities?: PriorityConfig[];
  linkTypes?: LinkTypeConfig[];
  createdAt?: Date;
  updatedAt?: Date;
}
