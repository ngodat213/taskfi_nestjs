import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class AddRetroCommentDto {
  @ApiProperty({
    description: 'Comment body content',
    example: 'Great suggestion!',
  })
  @IsNotEmpty()
  @IsString()
  content!: string;
}
