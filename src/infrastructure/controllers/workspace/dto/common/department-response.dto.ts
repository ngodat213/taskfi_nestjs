import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { Department } from '@/domain/model/department';

export class DepartmentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  workspaceId!: string;

  @ApiProperty()
  name!: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  createdAt?: Date;

  @ApiPropertyOptional()
  updatedAt?: Date;

  constructor(department: Department) {
    this.id = department.id as string;
    this.workspaceId = department.workspaceId;
    this.name = department.name;
    this.description = department.description;
    this.createdAt = department.createdAt;
    this.updatedAt = department.updatedAt;
  }
}
