import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class StatusConfigDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: 'st_1',
    required: false,
  })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty({
    description: 'Constant key',
    example: 'TODO',
    required: false,
  })
  @IsString()
  @IsOptional()
  key?: string;

  @ApiProperty({
    description: 'The display order index of the status',
    example: 1,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  no?: number;

  @ApiProperty({ description: 'The name of the status', example: 'To Do' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'The color of the status',
    example: '#cccccc',
    required: false,
  })
  @IsString()
  @IsOptional()
  color?: string;

  @ApiProperty({
    description: 'The category of the status (e.g., TODO, IN_PROGRESS, DONE)',
    example: 'TODO',
  })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiProperty({
    description: 'Whether this status is default on issue creation',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
