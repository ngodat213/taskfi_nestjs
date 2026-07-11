import { ApiProperty } from '@nestjs/swagger';

export class ResendOtpErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'User already verified' })
  message!: string;
  @ApiProperty({ example: 'already_verified' })
  errorCode!: string;
}
