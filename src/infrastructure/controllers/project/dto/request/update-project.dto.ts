import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class UpdateProjectDto {
  @ApiProperty({ example: 'Task Management System', required: false })
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(100)
  name?: string;
  @ApiProperty({ example: 'SOFTWARE', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  projectType?: string;
  @ApiProperty({ example: 'This is a description', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;
  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  @IsString()
  @IsOptional()
  @IsString()
  logoPublicId?: string;
  @ApiProperty({ example: 'user-123', required: false })
  @IsString()
  @IsOptional()
  leadId?: string;
}
