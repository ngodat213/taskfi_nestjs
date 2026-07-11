import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetIssuesQueryDto {
  @ApiPropertyOptional({ description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;
  @ApiPropertyOptional({ description: 'Number of items per page' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(50)
  limit?: number;
  @ApiPropertyOptional({ description: 'Search query (summary or key)' })
  @IsOptional()
  @IsString()
  search?: string;
  @ApiPropertyOptional({ description: 'Filter by team ID' })
  @IsOptional()
  @IsString()
  teamId?: string;
  @ApiPropertyOptional({ description: 'Filter by assignee ID' })
  @IsOptional()
  @IsString()
  assigneeId?: string;
  @ApiPropertyOptional({ description: 'Filter by reporter ID' })
  @IsOptional()
  @IsString()
  reporterId?: string;
  @ApiPropertyOptional({ description: 'Filter by issue type' })
  @IsOptional()
  @IsString()
  type?: string;
  @ApiPropertyOptional({ description: 'Filter by issue status' })
  @IsOptional()
  @IsString()
  status?: string;
  @ApiPropertyOptional({ description: 'Filter by issue priority' })
  @IsOptional()
  @IsString()
  priority?: string;
}
