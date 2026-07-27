import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RetroItemResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  sessionId!: string;

  @ApiProperty({ enum: ['WENT_WELL', 'TO_IMPROVE', 'ACTION_ITEM'] })
  category!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty()
  votesCount!: number;

  @ApiPropertyOptional()
  completed?: boolean;

  @ApiPropertyOptional()
  assigneeId?: string;

  @ApiPropertyOptional()
  dueDate?: Date;

  @ApiProperty()
  createdById!: string;

  @ApiPropertyOptional()
  userVoted?: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
