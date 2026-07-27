import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { IssuePriority, IssueStatus, IssueType } from '@/domain/model/issue';

export class CreateIssueDto {
  @ApiProperty({ example: 'Fix login bug' })
  @IsNotEmpty()
  @IsString()
  summary!: string;
  @ApiProperty({ example: 'BUG' })
  @IsNotEmpty()
  @IsString()
  type!: IssueType;
  @ApiProperty({ example: 'TODO' })
  @IsNotEmpty()
  @IsString()
  status!: IssueStatus;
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
  priority?: IssuePriority;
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
