import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class PriorityConfigDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: 'pr_1',
    required: false,
  })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty({
    description: 'Constant key',
    example: 'medium',
    required: false,
  })
  @IsString()
  @IsOptional()
  key?: string;

  @ApiProperty({
    description: 'Display order index',
    example: 3,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  no?: number;

  @ApiProperty({ description: 'Priority name', example: 'Medium' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'Color hex code',
    example: '#f59e0b',
    required: false,
  })
  @IsString()
  @IsOptional()
  color?: string;

  @ApiProperty({ description: 'Icon name', example: 'equals', required: false })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiProperty({
    description: 'Whether this priority is default',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
