import { ApiProperty } from '@nestjs/swagger';

import { RetroItemResponseDto } from '@/infrastructure/controllers/retro/dto/response/retro-item-response.dto';
import { RetroSessionResponseDto } from '@/infrastructure/controllers/retro/dto/response/retro-session-response.dto';

export class RetroItemsGroupDto {
  @ApiProperty({ type: [RetroItemResponseDto] })
  wentWell!: RetroItemResponseDto[];

  @ApiProperty({ type: [RetroItemResponseDto] })
  toImprove!: RetroItemResponseDto[];

  @ApiProperty({ type: [RetroItemResponseDto] })
  actionItem!: RetroItemResponseDto[];
}

export class RetroSessionDetailResponseDto {
  @ApiProperty({ type: RetroSessionResponseDto })
  session!: RetroSessionResponseDto;

  @ApiProperty({ type: RetroItemsGroupDto })
  items!: RetroItemsGroupDto;
}
