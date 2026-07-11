import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Invalid or expired OTP' })
  message!: string;
  @ApiProperty({ example: 'invalid_otp' })
  errorCode!: string;
  @ApiProperty({
    example: {
      email: ['email must be an email'],
      otp: ['otp should not be empty'],
      newPassword: ['password must be at least 6 characters'],
    },
  })
  validationErrors?: Record<string, string[]>;
}
