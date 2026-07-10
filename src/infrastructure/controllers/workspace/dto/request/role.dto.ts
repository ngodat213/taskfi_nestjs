import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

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

export class GetRolesQueryDto {
  @ApiProperty({ required: false, type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @ApiProperty({ required: false, type: Number, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(50)
  limit?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}

export class RoleResponseDto {
  @ApiProperty({ example: 'role-123' })
  id!: string;

  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;

  @ApiProperty({ example: 'Manager' })
  name!: string;

  @ApiProperty({ example: 'Workspace Manager', required: false })
  description?: string;

  @ApiProperty({ example: ['workspace:update', 'task:create'] })
  permissions!: string[];

  @ApiProperty({ example: 'workspace', enum: ['workspace', 'project'] })
  scope!: 'workspace' | 'project';

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
