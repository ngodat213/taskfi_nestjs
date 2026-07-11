import { IsArray, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class UpdateRoleDto {
  @ApiProperty({ example: 'Manager', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Workspace Manager', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: ['workspace:update', 'task:create'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];
}
