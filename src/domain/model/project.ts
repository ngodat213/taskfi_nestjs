export class Project {
  id?: string;
  workspaceId!: string;
  groupId!: string;
  key!: string;
  name!: string;
  projectType?: string;
  description?: string;
  logoPublicId?: string;
  leadId?: string;
  teamIds?: string[];
  issueCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
