import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRetroSessionDto {
  @ApiPropertyOptional({ description: 'ID of the associated Sprint' })
  @IsOptional()
  @IsString()
  sprintId?: string;

  @ApiProperty({
    description: 'Name of the Sprint or Retro Session',
    example: 'Sprint 24',
  })
  @IsNotEmpty()
  @IsString()
  sprintName!: string;

  @ApiPropertyOptional({
    description: 'Title of the Retro Session',
    example: 'Sprint 24 Retrospective',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Date of the Retro session' })
  @IsOptional()
  @IsDateString()
  date?: Date;

  @ApiPropertyOptional({
    description: 'Team sentiment score (0-5)',
    example: 4.8,
  })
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
}
