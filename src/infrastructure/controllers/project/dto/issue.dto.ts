import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  Max,
  IsArray,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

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

export class IssueResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  projectId!: string;

  @ApiProperty()
  issueKey!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  summary!: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  reporterId!: string;

  @ApiPropertyOptional()
  assigneeId?: string;

  @ApiPropertyOptional()
  priority?: string;

  @ApiPropertyOptional()
  parentId?: string;

  @ApiPropertyOptional()
  sprintId?: string;

  @ApiPropertyOptional()
  storyPoints?: number;

  @ApiPropertyOptional()
  originalEstimateSeconds?: number;

  @ApiPropertyOptional()
  remainingEstimateSeconds?: number;

  @ApiPropertyOptional()
  timeSpentSeconds?: number;

  @ApiPropertyOptional()
  dueDate?: Date;

  @ApiPropertyOptional()
  links?: unknown[];

  @ApiPropertyOptional()
  attachments?: unknown[];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class GetIssuesQueryDto {
  @ApiPropertyOptional({ description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @ApiPropertyOptional({ description: 'Number of items per page' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(50)
  limit?: number;

  @ApiPropertyOptional({ description: 'Search query (summary or key)' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by team ID' })
  @IsOptional()
  @IsString()
  teamId?: string;

  @ApiPropertyOptional({ description: 'Filter by assignee ID' })
  @IsOptional()
  @IsString()
  assigneeId?: string;

  @ApiPropertyOptional({ description: 'Filter by reporter ID' })
  @IsOptional()
  @IsString()
  reporterId?: string;

  @ApiPropertyOptional({ description: 'Filter by issue type' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'Filter by issue status' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Filter by issue priority' })
  @IsOptional()
  @IsString()
  priority?: string;
}

export class GetIssueStatsQueryDto extends OmitType(GetIssuesQueryDto, [
  'page',
  'limit',
] as const) {}

export class IssueStatsResponseDto {
  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  types!: Record<string, number>;

  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  statuses!: Record<string, number>;

  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  priorities!: Record<string, number>;
}
