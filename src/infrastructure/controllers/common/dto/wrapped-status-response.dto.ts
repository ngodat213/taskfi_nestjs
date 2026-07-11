import { ApiProperty } from '@nestjs/swagger';

import { StatusResponseDto } from '@/infrastructure/controllers/common/dto/status-response.dto';

export class WrappedStatusResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: StatusResponseDto })
  data!: StatusResponseDto;
}
