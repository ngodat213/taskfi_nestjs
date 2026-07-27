import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateIssueLinkDto {
  @ApiProperty({
    description: 'ID of the target issue to link',
    example: '60d5ecb8b5c9c22b4c8b4567',
  })
  @IsNotEmpty()
  @IsString()
  targetIssueId!: string;

  @ApiProperty({
    description:
      'Type of link (e.g. blocks, is_blocked_by, relates_to, duplicates, clones, causes)',
    example: 'blocks',
  })
  @IsNotEmpty()
  @IsString()
  type!: string;
}
