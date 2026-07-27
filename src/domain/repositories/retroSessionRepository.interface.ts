import { RetroSession } from '@/domain/model/retro-session';

export interface IRetroSessionRepository {
  create(session: RetroSession): Promise<RetroSession>;
  findById(id: string): Promise<RetroSession | null>;
  findByProjectId(
    projectId: string,
    sprintId?: string,
  ): Promise<RetroSession[]>;
  update(id: string, data: Partial<RetroSession>): Promise<RetroSession | null>;
  delete(id: string): Promise<void>;
}
