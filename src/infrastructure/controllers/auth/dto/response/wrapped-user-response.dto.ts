import { ApiProperty } from '@nestjs/swagger';

import { UserResponseDto } from '@/infrastructure/controllers/auth/dto/response/user-response.dto';

export class WrappedUserResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: UserResponseDto })
  data!: UserResponseDto;
}
