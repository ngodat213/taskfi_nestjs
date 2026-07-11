import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class StatusConfigDto {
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
}
