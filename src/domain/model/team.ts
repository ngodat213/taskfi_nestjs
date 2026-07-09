export class Team {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  leadId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
