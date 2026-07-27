import { ApiProperty } from '@nestjs/swagger';

export class ToggleVoteResponseDto {
  @ApiProperty({ example: true })
  voted!: boolean;

  @ApiProperty({ example: 5 })
  votesCount!: number;
}
