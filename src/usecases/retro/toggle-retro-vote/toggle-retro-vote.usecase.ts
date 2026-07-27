import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroVote } from '@/domain/model/retro-vote';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';
import { IRetroVoteRepository } from '@/domain/repositories/retroVoteRepository.interface';

export interface ToggleVoteResult {
  voted: boolean;
  votesCount: number;
}

@Injectable()
export class ToggleRetroVoteUseCase {
  constructor(
    private readonly retroItemRepository: IRetroItemRepository,
    private readonly retroVoteRepository: IRetroVoteRepository,
  ) {}

  async execute(itemId: string, userId: string): Promise<ToggleVoteResult> {
    const item = await this.retroItemRepository.findById(itemId);
    if (!item) {
      throw new NotFoundException('retro.error.ITEM_NOT_FOUND');
    }

    const existingVote = await this.retroVoteRepository.findByItemAndUser(
      itemId,
      userId,
    );

    let voted = false;
    if (existingVote) {
      // Unvote
      await this.retroVoteRepository.delete(itemId, userId);
      await this.retroItemRepository.incrementVotes(itemId, -1);
      voted = false;
    } else {
      // Vote
      const vote = new RetroVote();
      vote.itemId = itemId;
      vote.userId = userId;
      await this.retroVoteRepository.create(vote);
      await this.retroItemRepository.incrementVotes(itemId, 1);
      voted = true;
    }

    const updatedItem = await this.retroItemRepository.findById(itemId);
    return {
      voted,
      votesCount: updatedItem?.votesCount ?? 0,
    };
  }
}
