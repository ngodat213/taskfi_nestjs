export class Role {
  id!: string;
  workspaceId!: string;
  name!: string;
  scope!: 'workspace' | 'project';
  description?: string;
  permissions!: string[];
  createdAt!: Date;
  updatedAt!: Date;
  deletedAt?: Date;
}
