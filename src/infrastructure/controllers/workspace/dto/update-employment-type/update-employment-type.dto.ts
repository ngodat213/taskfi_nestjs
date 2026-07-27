import { IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateEmploymentTypeDto {
  @ApiPropertyOptional({ description: 'The name of the employment type' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'The description of the employment type',
  })
  @IsString()
  @IsOptional()
  description?: string;
}
