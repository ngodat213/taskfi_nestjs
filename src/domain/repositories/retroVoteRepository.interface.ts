import { RetroVote } from '@/domain/model/retro-vote';

export interface IRetroVoteRepository {
  findByItemAndUser(itemId: string, userId: string): Promise<RetroVote | null>;
  create(vote: RetroVote): Promise<RetroVote>;
  delete(itemId: string, userId: string): Promise<void>;
  findUserVotedItemIds(itemIds: string[], userId: string): Promise<string[]>;
}
