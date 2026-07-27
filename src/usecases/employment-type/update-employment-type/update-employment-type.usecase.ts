import { Injectable, NotFoundException } from '@nestjs/common';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';

@Injectable()
export class UpdateEmploymentTypeUseCase {
  constructor(
    private readonly employmentTypeRepository: IEmploymentTypeRepository,
  ) {}

  async execute(
    id: string,
    name?: string,
    description?: string,
  ): Promise<EmploymentType> {
    const employmentType = await this.employmentTypeRepository.findById(id);
    if (!employmentType) {
      throw new NotFoundException(`EmploymentType with id ${id} not found`);
    }

    const updateData: Partial<EmploymentType> = {};
    if (name !== undefined) {
      updateData.name = name;
    }
    if (description !== undefined) {
      updateData.description = description;
    }

    const updated = await this.employmentTypeRepository.update(id, updateData);
    if (!updated) {
      throw new NotFoundException(`EmploymentType with id ${id} not found`);
    }

    return updated;
  }
}
