import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSystemConfigDto {
  @ApiProperty({ description: 'The configuration value (any JSON object)' })
  @IsNotEmpty()
  value!: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Optional description of this config' })
  @IsString()
  @IsOptional()
  description?: string;
}
