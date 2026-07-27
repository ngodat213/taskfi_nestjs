import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { EmploymentType } from '@/domain/model/employmentType';

export class EmploymentTypeResponseDto {
  @ApiProperty({ description: 'Employment Type ID' })
  id: string;

  @ApiProperty({ description: 'Workspace ID' })
  workspaceId: string;

  @ApiProperty({ description: 'Employment Type Name' })
  name: string;

  @ApiPropertyOptional({ description: 'Employment Type Description' })
  description?: string;

  @ApiProperty({ description: 'Creation Date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last Update Date' })
  updatedAt: Date;

  constructor(model: EmploymentType) {
    this.id = model.id as string;
    this.workspaceId = model.workspaceId;
    this.name = model.name;
    this.description = model.description;
    this.createdAt = model.createdAt as Date;
    this.updatedAt = model.updatedAt as Date;
  }
}
