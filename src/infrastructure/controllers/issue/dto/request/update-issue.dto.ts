import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateIssueDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  summary?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;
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
  @IsNumber()
  timeSpentSeconds?: number;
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
