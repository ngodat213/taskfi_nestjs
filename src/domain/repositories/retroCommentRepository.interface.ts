import { RetroComment } from '@/domain/model/retro-comment';

export interface IRetroCommentRepository {
  create(comment: RetroComment): Promise<RetroComment>;
  findByItemId(itemId: string): Promise<RetroComment[]>;
  delete(id: string): Promise<void>;
}
