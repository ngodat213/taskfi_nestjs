import { WorkspaceMember } from '@/domain/model/workspaceMember';

export interface MemberStatsDto {
  byRole: { id: string; name: string; count: number }[];
  byDepartment: { id: string | null; name: string; count: number }[];
  byEmploymentType: { id: string | null; name: string; count: number }[];
  total: number;
}

export interface IWorkspaceMemberRepository {
  insert(member: WorkspaceMember): Promise<WorkspaceMember>;
  findByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceMember | null>;
  findByUser(userId: string): Promise<WorkspaceMember[]>;
  findByRole(roleId: string): Promise<WorkspaceMember[]>;
  deleteByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<boolean>;
  findByWorkspaceId(workspaceId: string): Promise<WorkspaceMember[]>;
  findWithPagination(
    workspaceId: string,
    page: number,
    limit: number,
    search?: string,
    roleId?: string,
    departmentId?: string,
    employmentTypeId?: string,
  ): Promise<{ data: WorkspaceMember[]; total: number }>;
  getMemberStats(workspaceId: string): Promise<MemberStatsDto>;
  update(
    workspaceId: string,
    userId: string,
    data: Partial<WorkspaceMember>,
  ): Promise<WorkspaceMember | null>;
}
