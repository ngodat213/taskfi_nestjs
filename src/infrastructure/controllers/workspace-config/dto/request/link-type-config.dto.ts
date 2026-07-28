import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class LinkTypeConfigDto {
  @ApiProperty({ description: 'Source type key', example: 'blocks' })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @ApiProperty({
    description: 'Target inverse type key',
    example: 'is_blocked_by',
  })
  @IsString()
  @IsNotEmpty()
  inverseType!: string;

  @ApiProperty({
    description: 'Inward label display text',
    example: 'is blocked by',
  })
  @IsString()
  @IsNotEmpty()
  inwardLabel!: string;

  @ApiProperty({ description: 'Outward label display text', example: 'blocks' })
  @IsString()
  @IsNotEmpty()
  outwardLabel!: string;
}
