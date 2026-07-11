import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIssueDto {
  @ApiProperty({ example: 'Fix login bug' })
  @IsNotEmpty()
  @IsString()
  summary!: string;
  @ApiProperty({ example: 'Bug' })
  @IsNotEmpty()
  @IsString()
  type!: string;
  @ApiProperty({ example: 'To Do' })
  @IsNotEmpty()
  @IsString()
  status!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assigneeId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  priority?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sprintId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  storyPoints?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  originalEstimateSeconds?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  remainingEstimateSeconds?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: Date;
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  links?: unknown[];
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  attachments?: unknown[];
}
