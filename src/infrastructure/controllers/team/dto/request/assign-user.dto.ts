import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class AssignUserDto {
  @ApiProperty({ example: 'user-123' })
  @IsNotEmpty()
  @IsString()
  userId!: string;
}
