import { WorkspaceMember } from '@/domain/model/workspaceMember';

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
  ): Promise<{ data: WorkspaceMember[]; total: number }>;
}
