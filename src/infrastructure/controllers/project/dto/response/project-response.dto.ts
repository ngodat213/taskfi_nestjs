import { IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class ProjectResponseDto {
  @ApiProperty({ example: 'proj-123' })
  @IsString()
  id!: string;
  @ApiProperty({ description: 'ID of the workspace this project belongs to' })
  @IsString()
  workspaceId!: string;
  @ApiProperty({ description: 'ID of the group this project belongs to' })
  @IsString()
  groupId!: string;
  @ApiProperty({ description: 'Short key for the project', example: 'TASKFI' })
  key!: string;
  @ApiProperty({ example: 'Task Management System' })
  name!: string;
  @ApiProperty({ example: 'SOFTWARE', required: false })
  projectType?: string;
  @ApiProperty({ example: 'This is a description', required: false })
  description?: string;
  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  logoPublicId?: string;
  @ApiProperty({ example: 'user-123', required: false })
  leadId?: string;
  @ApiProperty()
  createdAt!: Date;
  @ApiProperty()
  updatedAt!: Date;
}
