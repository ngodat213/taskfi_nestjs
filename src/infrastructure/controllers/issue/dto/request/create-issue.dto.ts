import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { IssuePriority, IssueStatus, IssueType } from '@/domain/model/issue';
import { AttachmentDto } from '@/infrastructure/controllers/issue/dto/request/update-issue.dto';

export class CreateIssueDto {
  @ApiProperty({ example: 'Fix login bug' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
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
  @Min(0)
  storyPoints?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  originalEstimateSeconds?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  remainingEstimateSeconds?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: Date;
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  links?: unknown[];
  @ApiPropertyOptional({ type: [AttachmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}
