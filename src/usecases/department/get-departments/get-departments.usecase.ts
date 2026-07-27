import { Injectable } from '@nestjs/common';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';

@Injectable()
export class GetDepartmentsUseCase {
  constructor(private readonly departmentRepository: IDepartmentRepository) {}

  async execute(workspaceId: string, search?: string): Promise<Department[]> {
    return this.departmentRepository.findByWorkspaceId(workspaceId, search);
  }
}
