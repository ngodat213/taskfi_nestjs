import { ApiProperty } from '@nestjs/swagger';

export class RefreshErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Invalid refresh token' })
  message!: string;
  @ApiProperty({ example: 'invalid_refresh_token' })
  errorCode!: string;
}
