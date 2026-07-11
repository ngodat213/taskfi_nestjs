import { Department } from '@/domain/model/department';

export interface IDepartmentRepository {
  insert(department: Department): Promise<Department>;
  findById(id: string): Promise<Department | null>;
  findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<Department[]>;
  update(
    id: string,
    department: Partial<Department>,
  ): Promise<Department | null>;
  deleteById(id: string): Promise<void>;
}
