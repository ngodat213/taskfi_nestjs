import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetEmploymentTypesQueryDto {
  @ApiPropertyOptional({ description: 'Search query for employment type name' })
  @IsOptional()
  @IsString()
  search?: string;
}
