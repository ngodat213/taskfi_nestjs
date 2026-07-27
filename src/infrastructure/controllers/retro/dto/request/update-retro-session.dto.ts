import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export enum RetroStatusEnum {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export class UpdateRetroSessionDto {
  @ApiPropertyOptional({ enum: RetroStatusEnum })
  @IsOptional()
  @IsEnum(RetroStatusEnum)
  status?: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED';

  @ApiPropertyOptional({ description: 'Team sentiment score (0-5)' })
  @IsOptional()
  @IsNumber()
  sentimentScore?: number;

  @ApiPropertyOptional({ description: 'Total story points completed' })
  @IsOptional()
  @IsNumber()
  totalPointsCompleted?: number;

  @ApiPropertyOptional({ description: 'Total story points planned' })
  @IsOptional()
  @IsNumber()
  totalPointsPlanned?: number;

  @ApiPropertyOptional({ description: 'Sprint Name' })
  @IsOptional()
  @IsString()
  sprintName?: string;

  @ApiPropertyOptional({ description: 'Retro Session Title' })
  @IsOptional()
  @IsString()
  title?: string;
}
