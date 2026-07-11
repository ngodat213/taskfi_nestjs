import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { IssueTypeConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/issue-type-config.dto';
import { StatusConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/status-config.dto';

export class UpdateWorkspaceConfigDto {
  @ApiProperty({
    description: 'The updated list of statuses for the workspace',
    type: [StatusConfigDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StatusConfigDto)
  statuses?: StatusConfigDto[];

  @ApiProperty({
    description: 'The updated list of issue types for the workspace',
    type: [IssueTypeConfigDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IssueTypeConfigDto)
  issueTypes?: IssueTypeConfigDto[];
}
