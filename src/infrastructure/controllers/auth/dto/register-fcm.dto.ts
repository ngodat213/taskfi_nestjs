import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RegisterFcmDto {
  @ApiProperty({ example: 'eXamPLe-fCm-tOkeN' })
  @IsString()
  @IsNotEmpty()
  token!: string;
}
