import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id!: string;
  @ApiProperty({ example: 'user@example.com' })
  email!: string;
  @ApiProperty({ example: 'user', description: 'Can be user or admin' })
  global_role?: string;
  @ApiProperty({ example: 'Dat Ngo', required: false })
  full_name?: string;
  @ApiProperty({ example: 'https://example.com/avatar.jpg', required: false })
  avatar_public_id?: string;
  @ApiProperty({ example: 'active' })
  status?: string;
  @ApiProperty({ example: true })
  is_email_verified?: boolean;
  @ApiProperty({ example: '2023-10-01T12:00:00.000Z' })
  createdAt?: Date;
  @ApiProperty({ example: '2023-10-01T12:00:00.000Z' })
  updatedAt?: Date;
}
