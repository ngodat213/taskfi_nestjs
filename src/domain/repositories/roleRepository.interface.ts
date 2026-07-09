import { Role } from '@/domain/model/role';

export interface IRoleRepository {
  insert(role: Role): Promise<Role>;
  findById(id: string): Promise<Role | null>;
  findByName(workspaceId: string, name: string): Promise<Role | null>;
  findByWorkspaceId(workspaceId: string): Promise<Role[]>;
  findWithPagination(
    workspaceId: string,
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Role[]; total: number }>;
  update(role: Role): Promise<Role>;
  deleteById(id: string): Promise<boolean>;
}
