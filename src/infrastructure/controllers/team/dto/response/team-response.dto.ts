import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TeamResponseDto {
  @ApiProperty({ example: 'team-123' })
  id!: string;
  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;
  @ApiProperty({ example: 'Backend Team' })
  name!: string;
  @ApiPropertyOptional()
  description?: string;
  @ApiPropertyOptional()
  leadId?: string;
  @ApiProperty()
  createdAt!: Date;
  @ApiProperty()
  updatedAt!: Date;
}
