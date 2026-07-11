import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ example: 'ws-123' })
  @IsNotEmpty()
  @IsString()
  workspaceId!: string;
  @ApiProperty({ example: 'Backend Team' })
  @IsNotEmpty()
  @IsString()
  name!: string;
  @ApiPropertyOptional({ example: 'The backend engineers' })
  @IsOptional()
  @IsString()
  description?: string;
}
