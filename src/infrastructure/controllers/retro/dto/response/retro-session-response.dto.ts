import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RetroSessionResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  projectId!: string;

  @ApiPropertyOptional()
  sprintId?: string;

  @ApiProperty()
  sprintName!: string;

  @ApiPropertyOptional()
  title?: string;

  @ApiProperty()
  date!: Date;

  @ApiProperty()
  sentimentScore!: number;

  @ApiProperty()
  totalPointsCompleted!: number;

  @ApiProperty()
  totalPointsPlanned!: number;

  @ApiProperty({ enum: ['DRAFT', 'IN_PROGRESS', 'COMPLETED'] })
  status!: string;

  @ApiProperty()
  createdById!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
