import { IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class UpdateProjectDto {
  @ApiProperty({ example: 'Task Management System', required: false })
  @IsString()
  @IsOptional()
  name?: string;
  @ApiProperty({ example: 'SOFTWARE', required: false })
  @IsString()
  @IsOptional()
  projectType?: string;
  @ApiProperty({ example: 'user-123', required: false })
  @IsString()
  @IsOptional()
  leadId?: string;
}
