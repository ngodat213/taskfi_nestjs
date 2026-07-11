import { ApiProperty } from '@nestjs/swagger';

import { StatusMessageResponseDto } from '@/infrastructure/controllers/common/dto/status-message-response.dto';

export class WrappedStatusMessageResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: StatusMessageResponseDto })
  data!: StatusMessageResponseDto;
}
