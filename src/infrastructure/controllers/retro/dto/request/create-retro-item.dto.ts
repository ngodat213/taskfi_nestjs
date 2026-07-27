import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum RetroCategoryEnum {
  WENT_WELL = 'WENT_WELL',
  TO_IMPROVE = 'TO_IMPROVE',
  ACTION_ITEM = 'ACTION_ITEM',
}

export class CreateRetroItemDto {
  @ApiProperty({
    enum: RetroCategoryEnum,
    example: RetroCategoryEnum.WENT_WELL,
  })
  @IsNotEmpty()
  @IsEnum(RetroCategoryEnum)
  category!: 'WENT_WELL' | 'TO_IMPROVE' | 'ACTION_ITEM';

  @ApiProperty({
    description: 'Title of the retro item',
    example: 'CI/CD pipeline speed improved',
  })
  @IsNotEmpty()
  @IsString()
  title!: string;

  @ApiPropertyOptional({ description: 'Detailed description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Tags associated with item',
    example: ['DevOps', 'CI/CD'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Assignee ID for action items' })
  @IsOptional()
  @IsString()
  assigneeId?: string;

  @ApiPropertyOptional({ description: 'Due date for action items' })
  @IsOptional()
  @IsDateString()
  dueDate?: Date;
}
