export type WorkspaceMemberStatus =
  'active' | 'pending' | 'invited' | 'rejected' | 'suspended' | (string & {});

export class WorkspaceMember {
  id!: string;
  workspaceId!: string;
  userId!: string;
  roleId!: string;
  username?: string;
  phone?: string;
  location?: string;
  jobTitle?: string;
  departmentId?: string;
  employmentTypeId?: string;
  skills?: string;
  personalNote?: string;
  status?: WorkspaceMemberStatus;
  createdAt!: Date;
  updatedAt!: Date;
  deletedAt?: Date;
}
