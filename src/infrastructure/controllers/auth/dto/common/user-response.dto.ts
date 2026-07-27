import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { User } from '@/domain/model/user';
import { parseMediaAsset } from '@/infrastructure/common/utils/media-asset.util';

export class UserAvatarDto {
  @ApiPropertyOptional({ example: 'user-123' })
  uploaderId?: string;

  @ApiProperty({
    example:
      'https://res.cloudinary.com/demo/image/upload/v1/taskfi_uploads/avatar.png',
  })
  fileUrl!: string;

  @ApiPropertyOptional({ example: 'avatar.png' })
  originalName?: string;

  @ApiProperty({ example: 'taskfi_uploads/avatar' })
  publicId!: string;

  @ApiPropertyOptional({ example: 212474 })
  fileSize?: number;
}

export class UserResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id!: string;
  @ApiProperty({ example: 'user@example.com' })
  email!: string;
  @ApiProperty({ example: 'user', description: 'Can be user or admin' })
  global_role?: string;
  @ApiProperty({ example: 'Dat Ngo', required: false })
  full_name?: string;
  @ApiPropertyOptional({ type: UserAvatarDto })
  avatar?: UserAvatarDto;
  @ApiProperty({ example: 'active' })
  status?: string;
  @ApiProperty({ example: true })
  is_email_verified?: boolean;
  @ApiProperty({ example: '2023-10-01T12:00:00.000Z' })
  createdAt?: Date;
  @ApiProperty({ example: '2023-10-01T12:00:00.000Z' })
  updatedAt?: Date;

  static fromDomain(user: User): UserResponseDto {
    return {
      id: user.id ?? '',
      email: user.email,
      global_role: user.global_role ?? 'user',
      full_name: user.full_name,
      avatar: parseMediaAsset(user.avatarPublicId, user.id),
      status: user.status,
      is_email_verified: user.is_email_verified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
