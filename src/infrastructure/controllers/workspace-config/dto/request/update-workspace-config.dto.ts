import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { IssueTypeConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/issue-type-config.dto';
import { LinkTypeConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/link-type-config.dto';
import { PriorityConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/priority-config.dto';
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

  @ApiProperty({
    description: 'The updated list of priorities for the workspace',
    type: [PriorityConfigDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriorityConfigDto)
  priorities?: PriorityConfigDto[];

  @ApiProperty({
    description: 'The updated list of link types for the workspace',
    type: [LinkTypeConfigDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkTypeConfigDto)
  linkTypes?: LinkTypeConfigDto[];
}
