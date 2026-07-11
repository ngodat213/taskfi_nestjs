import { Injectable } from '@nestjs/common';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';

@Injectable()
export class CreateEmploymentTypeUseCase {
  constructor(
    private readonly employmentTypeRepository: IEmploymentTypeRepository,
  ) {}

  async execute(
    workspaceId: string,
    name: string,
    description?: string,
  ): Promise<EmploymentType> {
    const employmentType = new EmploymentType();
    employmentType.workspaceId = workspaceId;
    employmentType.name = name;
    employmentType.description = description;

    return this.employmentTypeRepository.insert(employmentType);
  }
}
