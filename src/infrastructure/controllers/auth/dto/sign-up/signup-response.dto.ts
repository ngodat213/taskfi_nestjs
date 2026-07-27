import { ApiProperty } from '@nestjs/swagger';

export class SignupResponseDto {
  @ApiProperty({ example: 'success' })
  status!: string;
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  userId!: string;
  @ApiProperty({ example: 'user@example.com' })
  email!: string;
}
