import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class WorkspaceMemberResponseDto {
  @ApiProperty({ example: 'member-123' })
  id!: string;

  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;

  @ApiProperty({ example: 'user-123' })
  userId!: string;

  @ApiProperty({ example: 'role-123' })
  roleId!: string;

  @ApiProperty({ example: 'datngovantien' })
  username!: string;

  @ApiProperty({ example: 'dat@example.com' })
  email!: string;

  @ApiProperty({ example: 'Owner' })
  roleName!: string;

  @ApiProperty()
  createdAt!: Date;
}

export class InviteWorkspaceMemberDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: 'role-123' })
  @IsString()
  @IsNotEmpty()
  roleId!: string;
}

export class GetMembersQueryDto {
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
