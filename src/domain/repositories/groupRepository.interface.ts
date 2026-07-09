import { Group } from '@/domain/model/group';

export interface IGroupRepository {
  insert(group: Group): Promise<Group>;
  findById(id: string): Promise<Group | null>;
  findByWorkspaceId(workspaceId: string, search?: string): Promise<Group[]>;
  update(id: string, group: Partial<Group>): Promise<Group | null>;
  deleteById(id: string): Promise<void>;
}
