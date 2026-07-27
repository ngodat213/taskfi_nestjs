export type ProjectType = 'scrum' | 'kanban' | 'waterfall' | (string & {});

export class Project {
  id?: string;
  workspaceId!: string;
  groupId!: string;
  key!: string;
  name!: string;
  projectType?: ProjectType;
  description?: string;
  logoPublicId?: string;
  leadId?: string;
  teamIds?: string[];
  issueCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
