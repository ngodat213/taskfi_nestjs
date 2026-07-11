import { Injectable, NotFoundException } from '@nestjs/common';

import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';

@Injectable()
export class DeleteEmploymentTypeUseCase {
  constructor(
    private readonly employmentTypeRepository: IEmploymentTypeRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const employmentType = await this.employmentTypeRepository.findById(id);
    if (!employmentType) {
      throw new NotFoundException(`EmploymentType with id ${id} not found`);
    }

    await this.employmentTypeRepository.deleteById(id);
  }
}
