export class Project {
  id?: string;
  workspaceId!: string;
  key!: string;
  name!: string;
  projectType?: string;
  leadId?: string;
  teamIds?: string[];
  issueCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
