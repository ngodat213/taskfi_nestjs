import { ApiProperty } from '@nestjs/swagger';

export class StatusMessageResponseDto {
  @ApiProperty({ example: 'success' })
  status!: string;
  @ApiProperty({ example: 'Operation completed successfully' })
  message!: string;
}
