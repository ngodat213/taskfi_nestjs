import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SystemConfigResponseDto {
  @ApiProperty()
  key!: string;

  @ApiProperty()
  value!: Record<string, unknown>;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  createdAt?: Date;

  @ApiPropertyOptional()
  updatedAt?: Date;
}
