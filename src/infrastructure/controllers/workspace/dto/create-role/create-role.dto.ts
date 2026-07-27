import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ example: 'Manager' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'Workspace Manager', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: ['workspace:update', 'task:create'] })
  @IsArray()
  @IsString({ each: true })
  permissions!: string[];

  @ApiProperty({
    example: 'workspace',
    enum: ['workspace', 'project'],
    required: false,
  })
  @IsOptional()
  @IsString()
  scope?: 'workspace' | 'project';
}
