import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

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
