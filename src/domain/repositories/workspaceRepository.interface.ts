import { Workspace } from '@/domain/model/workspace';

export interface IWorkspaceRepository {
  insert(workspace: Workspace): Promise<Workspace>;
  findById(id: string): Promise<Workspace | null>;
  findAll(): Promise<Workspace[]>;
  update(workspace: Workspace): Promise<Workspace>;
  deleteById(id: string): Promise<boolean>;
}
