import { IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetEmploymentTypesQueryDto {
  @ApiPropertyOptional({ description: 'Search query for employment type name' })
  @IsOptional()
  @IsString()
  search?: string;
}
