import { ApiProperty } from '@nestjs/swagger';

export class IssueStatsResponseDto {
  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  types!: Record<string, number>;
  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  statuses!: Record<string, number>;
  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  priorities!: Record<string, number>;
}
