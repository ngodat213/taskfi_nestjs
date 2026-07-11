import { ApiProperty } from '@nestjs/swagger';

export class ForbiddenErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Forbidden access' })
  message!: string;
  @ApiProperty({ example: 'FORBIDDEN', required: false })
  errorCode?: string;
}
