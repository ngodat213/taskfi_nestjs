import { ApiProperty } from '@nestjs/swagger';

import { SignupResponseDto } from '@/infrastructure/controllers/auth/dto/response/signup-response.dto';

export class WrappedSignupResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: SignupResponseDto })
  data!: SignupResponseDto;
}
