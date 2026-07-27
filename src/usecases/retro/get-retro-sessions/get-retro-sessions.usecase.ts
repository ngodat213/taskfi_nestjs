import { Injectable } from '@nestjs/common';

import { RetroSession } from '@/domain/model/retro-session';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';

@Injectable()
export class GetRetroSessionsUseCase {
  constructor(
    private readonly retroSessionRepository: IRetroSessionRepository,
  ) {}

  async execute(projectId: string, sprintId?: string): Promise<RetroSession[]> {
    return await this.retroSessionRepository.findByProjectId(
      projectId,
      sprintId,
    );
  }
}
