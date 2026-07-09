import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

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

  @ApiProperty({ example: 'https://example.com/logo.png', required: false })
  logoUrl?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class UpdateWorkspaceDto {
  @ApiProperty({ example: 'Updated Workspace Name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    example: 'https://example.com/logo-updated.png',
    required: false,
  })
  @IsOptional()
  @IsString()
  logoUrl?: string;
}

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
