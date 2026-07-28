import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class IssueTypeConfigDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: 'it_1',
    required: false,
  })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty({
    description: 'Constant key',
    example: 'story',
    required: false,
  })
  @IsString()
  @IsOptional()
  key?: string;

  @ApiProperty({
    description: 'The display order index of the issue type',
    example: 1,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  no?: number;

  @ApiProperty({ description: 'The name of the issue type', example: 'Task' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'Icon name',
    example: 'check-square',
    required: false,
  })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiProperty({
    description: 'Whether this type is subtask',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isSubtask?: boolean;

  @ApiProperty({
    description: 'Whether this type is default',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @ApiProperty({
    description: 'List of issue type names allowed to be parents for this type',
    example: ['Epic'],
    required: false,
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  allowedParentTypes?: string[];
}
