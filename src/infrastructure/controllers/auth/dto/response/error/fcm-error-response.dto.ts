import { ApiProperty } from '@nestjs/swagger';

export class FcmErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Validation failed' })
  message!: string;
  @ApiProperty({ example: 'validation_error' })
  errorCode!: string;
  @ApiProperty({ example: { token: ['token should not be empty'] } })
  validationErrors?: Record<string, string[]>;
}
