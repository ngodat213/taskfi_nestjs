import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroItem } from '@/domain/model/retro-item';
import { RetroSession } from '@/domain/model/retro-session';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';
import { IRetroVoteRepository } from '@/domain/repositories/retroVoteRepository.interface';

export interface RetroSessionDetailResult {
  session: RetroSession;
  items: {
    wentWell: RetroItem[];
    toImprove: RetroItem[];
    actionItem: RetroItem[];
  };
}

@Injectable()
export class GetRetroSessionDetailUseCase {
  constructor(
    private readonly retroSessionRepository: IRetroSessionRepository,
    private readonly retroItemRepository: IRetroItemRepository,
    private readonly retroVoteRepository: IRetroVoteRepository,
  ) {}

  async execute(
    sessionId: string,
    userId?: string,
  ): Promise<RetroSessionDetailResult> {
    const session = await this.retroSessionRepository.findById(sessionId);
    if (!session) {
      throw new NotFoundException('retro.error.SESSION_NOT_FOUND');
    }

    const items = await this.retroItemRepository.findBySessionId(
      sessionId,
      userId,
    );

    let userVotedItemIds: string[] = [];
    if (userId && items.length > 0) {
      const itemIds = items
        .map((i) => i.id)
        .filter((id): id is string => id !== undefined);
      userVotedItemIds = await this.retroVoteRepository.findUserVotedItemIds(
        itemIds,
        userId,
      );
    }

    const itemMap = items.map((item) => ({
      ...item,
      userVoted: userVotedItemIds.includes(item.id ?? ''),
    }));

    return {
      session,
      items: {
        wentWell: itemMap.filter((i) => i.category === 'WENT_WELL'),
        toImprove: itemMap.filter((i) => i.category === 'TO_IMPROVE'),
        actionItem: itemMap.filter((i) => i.category === 'ACTION_ITEM'),
      },
    };
  }
}
