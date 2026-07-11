import { ApiProperty } from '@nestjs/swagger';

export class UnauthorizedErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Unauthorized' })
  message!: string;
  @ApiProperty({ example: 'unauthorized' })
  errorCode!: string;
}
