import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProjectDto {
  @ApiProperty({ example: 'TASK' })
  @IsString()
  @IsNotEmpty()
  key!: string;

  @ApiProperty({ example: 'Task Management System' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'SOFTWARE', required: false })
  @IsString()
  @IsOptional()
  projectType?: string;
}

export class UpdateProjectDto {
  @ApiProperty({ example: 'Task Management System', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'SOFTWARE', required: false })
  @IsString()
  @IsOptional()
  projectType?: string;

  @ApiProperty({ example: 'user-123', required: false })
  @IsString()
  @IsOptional()
  leadId?: string;
}

export class GetProjectsQueryDto {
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

export class ProjectResponseDto {
  @ApiProperty({ example: 'proj-123' })
  id!: string;

  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;

  @ApiProperty({ example: 'TASK' })
  key!: string;

  @ApiProperty({ example: 'Task Management System' })
  name!: string;

  @ApiProperty({ example: 'SOFTWARE', required: false })
  projectType?: string;

  @ApiProperty({ example: 'user-123', required: false })
  leadId?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
