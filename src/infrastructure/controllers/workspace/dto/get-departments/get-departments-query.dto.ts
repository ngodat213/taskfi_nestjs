import { IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetDepartmentsQueryDto {
  @ApiPropertyOptional({ description: 'Search query for department name' })
  @IsOptional()
  @IsString()
  search?: string;
}
