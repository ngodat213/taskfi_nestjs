import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AssignUserDto {
  @ApiProperty({ example: 'user-123' })
  @IsNotEmpty()
  @IsString()
  userId!: string;
}
