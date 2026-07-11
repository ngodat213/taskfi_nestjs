import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class GetWorkspacesQueryDto {
  @ApiProperty({ required: false, type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;
  @ApiProperty({ required: false, type: Number, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(50)
  limit?: number;
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}
