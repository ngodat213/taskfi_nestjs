import { Injectable } from '@nestjs/common';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';

@Injectable()
export class CreateDepartmentUseCase {
  constructor(private readonly departmentRepository: IDepartmentRepository) {}

  async execute(
    workspaceId: string,
    name: string,
    description?: string,
  ): Promise<Department> {
    const department = new Department();
    department.workspaceId = workspaceId;
    department.name = name;
    department.description = description;

    return this.departmentRepository.insert(department);
  }
}
