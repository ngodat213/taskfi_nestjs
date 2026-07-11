import { ApiProperty } from '@nestjs/swagger';

export class ConflictErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Resource already exists' })
  message!: string;
  @ApiProperty({ example: 'CONFLICT', required: false })
  errorCode?: string;
}
