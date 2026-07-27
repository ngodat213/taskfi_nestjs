import { Injectable } from '@nestjs/common';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';

@Injectable()
export class GetEmploymentTypesUseCase {
  constructor(
    private readonly employmentTypeRepository: IEmploymentTypeRepository,
  ) {}

  async execute(
    workspaceId: string,
    search?: string,
  ): Promise<EmploymentType[]> {
    return this.employmentTypeRepository.findByWorkspaceId(workspaceId, search);
  }
}
