import { IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class UpdateWorkspaceDto {
  @ApiProperty({ example: 'Updated Workspace Name', required: false })
  @IsOptional()
  @IsString()
  name?: string;
  @ApiProperty({
    example: 'Updated Workspace description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
  @ApiProperty({
    example: 'https://example.com/logo-updated.png',
    required: false,
  })
  @IsOptional()
  @IsString()
  logoPublicId?: string;
}
