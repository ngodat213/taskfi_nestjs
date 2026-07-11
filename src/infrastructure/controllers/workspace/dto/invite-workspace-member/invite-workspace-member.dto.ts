import {
  IsEmail,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class InviteWorkspaceMemberDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;
  @ApiProperty({ example: 'role-123' })
  @IsString()
  @IsNotEmpty()
  roleId!: string;

  @ApiProperty({ example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  username?: string;

  @ApiProperty({ example: '+123456789', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'New York, USA', required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ example: 'Software Engineer', required: false })
  @IsString()
  @IsOptional()
  jobTitle?: string;

  @ApiProperty({ example: 'dept-123', required: false })
  @IsMongoId()
  @IsOptional()
  departmentId?: string;

  @ApiProperty({ example: 'empType-123', required: false })
  @IsMongoId()
  @IsOptional()
  employmentTypeId?: string;

  @ApiProperty({ example: 'Node.js, React', required: false })
  @IsString()
  @IsOptional()
  skills?: string;

  @ApiProperty({ example: 'Some note', required: false })
  @IsString()
  @IsOptional()
  personalNote?: string;
}
