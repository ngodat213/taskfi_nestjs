import { Injectable, NotFoundException } from '@nestjs/common';

import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';

@Injectable()
export class DeleteDepartmentUseCase {
  constructor(private readonly departmentRepository: IDepartmentRepository) {}

  async execute(id: string): Promise<void> {
    const department = await this.departmentRepository.findById(id);
    if (!department) {
      throw new NotFoundException(`Department with id ${id} not found`);
    }

    await this.departmentRepository.deleteById(id);
  }
}
