import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmploymentTypeDto {
  @ApiProperty({ description: 'The name of the employment type' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'The description of the employment type',
  })
  @IsString()
  @IsOptional()
  description?: string;
}
