import { ApiProperty } from '@nestjs/swagger';

import { IssueTypeConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/issue-type-config.dto';
import { LinkTypeConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/link-type-config.dto';
import { PriorityConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/priority-config.dto';
import { StatusConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/status-config.dto';

export class WorkspaceConfigResponseDto {
  @ApiProperty({ description: 'The ID of the workspace' })
  workspaceId!: string;

  @ApiProperty({
    description: 'List of custom statuses configured for the workspace',
    type: [StatusConfigDto],
  })
  statuses!: StatusConfigDto[];

  @ApiProperty({
    description: 'List of custom issue types configured for the workspace',
    type: [IssueTypeConfigDto],
  })
  issueTypes!: IssueTypeConfigDto[];

  @ApiProperty({
    description: 'List of custom priorities configured for the workspace',
    type: [PriorityConfigDto],
  })
  priorities!: PriorityConfigDto[];

  @ApiProperty({
    description: 'List of custom link types configured for the workspace',
    type: [LinkTypeConfigDto],
  })
  linkTypes!: LinkTypeConfigDto[];

  @ApiProperty({
    description: 'The creation date of the configuration',
    required: false,
  })
  createdAt?: Date;

  @ApiProperty({
    description: 'The last update date of the configuration',
    required: false,
  })
  updatedAt?: Date;
}
