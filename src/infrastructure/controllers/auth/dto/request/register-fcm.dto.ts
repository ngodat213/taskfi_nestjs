import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class RegisterFcmDto {
  @ApiProperty({ example: 'eXamPLe-fCm-tOkeN' })
  @IsString()
  @IsNotEmpty()
  token!: string;
}
