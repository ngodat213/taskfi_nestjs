import { Workspace } from '@/domain/model/workspace';

export interface IWorkspaceRepository {
  insert(workspace: Workspace): Promise<Workspace>;
  findById(id: string): Promise<Workspace | null>;
  findByIdsWithPagination(
    ids: string[],
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Workspace[]; total: number }>;
  findAll(): Promise<Workspace[]>;
  update(workspace: Workspace): Promise<Workspace>;
  deleteById(id: string): Promise<boolean>;
}
