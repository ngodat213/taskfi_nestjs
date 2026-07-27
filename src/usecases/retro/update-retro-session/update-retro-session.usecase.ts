import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroSession } from '@/domain/model/retro-session';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';

@Injectable()
export class UpdateRetroSessionUseCase {
  constructor(
    private readonly retroSessionRepository: IRetroSessionRepository,
  ) {}

  async execute(
    sessionId: string,
    data: {
      status?: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED';
      sentimentScore?: number;
      totalPointsCompleted?: number;
      totalPointsPlanned?: number;
      sprintName?: string;
      title?: string;
    },
  ): Promise<RetroSession> {
    const updated = await this.retroSessionRepository.update(sessionId, data);
    if (!updated) {
      throw new NotFoundException('retro.error.SESSION_NOT_FOUND');
    }
    return updated;
  }
}
