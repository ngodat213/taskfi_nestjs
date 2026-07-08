import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateWorkspaceDto {
  @ApiProperty({ example: 'My Workspace' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  @IsOptional()
  @IsString()
  logoUrl?: string;
}

export class WorkspaceResponseDto {
  @ApiProperty({ example: 'ws-123' })
  id!: string;

  @ApiProperty({ example: 'My Workspace' })
  name!: string;

  @ApiProperty({ example: 'user-123' })
  ownerId!: string;

  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  logoUrl?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
