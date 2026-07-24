import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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
  parentId?: string | null;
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
