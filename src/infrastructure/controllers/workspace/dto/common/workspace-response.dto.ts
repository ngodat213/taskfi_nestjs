import { ApiProperty } from '@nestjs/swagger';

export class WorkspaceResponseDto {
  @ApiProperty({ example: 'ws-123' })
  id!: string;
  @ApiProperty({ example: 'My Workspace' })
  name!: string;
  @ApiProperty({
    example: '60d0fe4f5311236168a109ca',
    description: 'The ID of the user who owns/created the workspace',
  })
  ownerId!: string;
  @ApiProperty({ example: 'My Workspace description', required: false })
  description?: string;
  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  logoPublicId?: string;
  @ApiProperty()
  createdAt!: Date;
  @ApiProperty()
  updatedAt!: Date;
}
