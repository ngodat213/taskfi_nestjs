import { ApiProperty } from '@nestjs/swagger';

import { TokenResponseDto } from '@/infrastructure/controllers/auth/dto/response/token-response.dto';

export class WrappedTokenResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: TokenResponseDto })
  data!: TokenResponseDto;
}
