import { Injectable, NotFoundException } from '@nestjs/common';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';

@Injectable()
export class UpdateDepartmentUseCase {
  constructor(private readonly departmentRepository: IDepartmentRepository) {}

  async execute(
    id: string,
    name?: string,
    description?: string,
  ): Promise<Department> {
    const department = await this.departmentRepository.findById(id);
    if (!department) {
      throw new NotFoundException(`Department with id ${id} not found`);
    }

    const updateData: Partial<Department> = {};
    if (name !== undefined) {
      updateData.name = name;
    }
    if (description !== undefined) {
      updateData.description = description;
    }

    const updated = await this.departmentRepository.update(id, updateData);
    if (!updated) {
      throw new NotFoundException(`Department with id ${id} not found`);
    }

    return updated;
  }
}
