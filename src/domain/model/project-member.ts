export class ProjectMember {
  id!: string;
  projectId!: string;
  userId!: string;
  roleId!: string;
  createdAt!: Date;
  updatedAt!: Date;
  deletedAt?: Date;
}
