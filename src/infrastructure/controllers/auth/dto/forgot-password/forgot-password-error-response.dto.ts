import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'User not found' })
  message!: string;
  @ApiProperty({ example: 'user_not_found' })
  errorCode!: string;
}
