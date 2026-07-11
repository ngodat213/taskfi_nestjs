import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetDepartmentsQueryDto {
  @ApiPropertyOptional({ description: 'Search query for department name' })
  @IsOptional()
  @IsString()
  search?: string;
}
