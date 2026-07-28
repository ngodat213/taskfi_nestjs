import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { IssuePriority, IssueStatus, IssueType } from '@/domain/model/issue';
import { CreateIssueLinkDto } from '@/infrastructure/controllers/issue/dto/request/create-issue-link.dto';

export class AttachmentDto {
  @ApiProperty()
  @IsString()
  uploaderId!: string;

  @ApiProperty()
  @IsString()
  fileUrl!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  originalName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  publicId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  fileSize?: number;
}

export class UpdateIssueDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  summary?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: IssueType;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: IssueStatus;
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
  @ValidateIf((object, value) => value !== null)
  @IsString()
  parentId?: string | null;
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
  @ApiPropertyOptional({ type: [CreateIssueLinkDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateIssueLinkDto)
  links?: CreateIssueLinkDto[];
  @ApiPropertyOptional({ type: [AttachmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}
