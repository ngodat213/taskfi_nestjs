import { ApiProperty } from '@nestjs/swagger';

export class VerifyEmailErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Invalid or expired OTP' })
  message!: string;
  @ApiProperty({ example: 'invalid_otp' })
  errorCode!: string;
}
