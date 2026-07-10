import { ApiProperty } from '@nestjs/swagger';

import { StatusResponseDto } from '@/infrastructure/controllers/auth/dto/response/status-response.dto';

export class WrappedStatusResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: StatusResponseDto })
  data!: StatusResponseDto;
}
