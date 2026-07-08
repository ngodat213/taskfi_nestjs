import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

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

export class AssignUserDto {
  @ApiProperty({ example: 'user-123' })
  @IsNotEmpty()
  @IsString()
  userId!: string;
}

export class TeamResponseDto {
  @ApiProperty({ example: 'team-123' })
  id!: string;

  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;

  @ApiProperty({ example: 'Backend Team' })
  name!: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  leadId?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
