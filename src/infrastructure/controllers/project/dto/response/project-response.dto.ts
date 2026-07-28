import { IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProjectLogoDto {
  @ApiPropertyOptional({ example: 'user-123' })
  uploaderId?: string;

  @ApiProperty({
    example:
      'https://res.cloudinary.com/demo/image/upload/v1/taskfi_uploads/logo.png',
  })
  fileUrl!: string;

  @ApiPropertyOptional({ example: 'logo.png' })
  originalName?: string;

  @ApiProperty({ example: 'taskfi_uploads/logo' })
  publicId!: string;

  @ApiPropertyOptional({ example: 212474 })
  fileSize?: number;
}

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
  @ApiPropertyOptional({ type: ProjectLogoDto })
  logo?: ProjectLogoDto;
  @ApiProperty({ example: 'user-123', required: false })
  leadId?: string;
  @ApiProperty()
  createdAt!: Date;
  @ApiProperty()
  updatedAt!: Date;
}
