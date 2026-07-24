import { ApiProperty } from '@nestjs/swagger';

export class GroupResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca' })
  id!: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109cb' })
  workspaceId!: string;

  @ApiProperty({ example: 'My Group' })
  name!: string;

  @ApiProperty({ example: 'Group description', required: false })
  description?: string;

  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  logoPublicId?: string;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  updatedAt!: Date;
}
