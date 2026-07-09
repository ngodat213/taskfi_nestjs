export class Role {
  id!: string;
  workspaceId!: string;
  name!: string;
  description?: string;
  permissions!: string[];
  createdAt!: Date;
  updatedAt!: Date;
  deletedAt?: Date;
}
