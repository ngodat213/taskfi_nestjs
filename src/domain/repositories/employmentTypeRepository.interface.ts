import { EmploymentType } from '@/domain/model/employmentType';

export interface IEmploymentTypeRepository {
  insert(employmentType: EmploymentType): Promise<EmploymentType>;
  findById(id: string): Promise<EmploymentType | null>;
  findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<EmploymentType[]>;
  update(
    id: string,
    employmentType: Partial<EmploymentType>,
  ): Promise<EmploymentType | null>;
  deleteById(id: string): Promise<void>;
}
