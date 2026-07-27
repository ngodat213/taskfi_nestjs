import { RetroItem } from '@/domain/model/retro-item';

export interface IRetroItemRepository {
  create(item: RetroItem): Promise<RetroItem>;
  findById(id: string): Promise<RetroItem | null>;
  findBySessionId(sessionId: string, userId?: string): Promise<RetroItem[]>;
  update(id: string, data: Partial<RetroItem>): Promise<RetroItem | null>;
  incrementVotes(id: string, count: number): Promise<void>;
  delete(id: string): Promise<void>;
}
