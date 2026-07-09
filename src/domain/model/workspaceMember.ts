export class WorkspaceMember {
  id!: string;
  workspaceId!: string;
  userId!: string;
  roleId!: string;
  createdAt!: Date;
  updatedAt!: Date;
  deletedAt?: Date;
}
