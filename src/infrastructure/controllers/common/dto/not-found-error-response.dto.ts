import { ApiProperty } from '@nestjs/swagger';

export class NotFoundErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Resource not found' })
  message!: string;
  @ApiProperty({ example: 'NOT_FOUND', required: false })
  errorCode?: string;
}
