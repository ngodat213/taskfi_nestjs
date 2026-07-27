import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroSession } from '@/domain/model/retro-session';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';

@Injectable()
export class CreateRetroSessionUseCase {
  constructor(
    private readonly retroSessionRepository: IRetroSessionRepository,
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(
    projectId: string,
    data: {
      sprintId?: string;
      sprintName: string;
      title?: string;
      date?: Date;
      sentimentScore?: number;
      totalPointsCompleted?: number;
      totalPointsPlanned?: number;
    },
    userId: string,
  ): Promise<RetroSession> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundException('project.error.NOT_FOUND');
    }

    const session = new RetroSession();
    session.projectId = projectId;
    session.sprintId = data.sprintId;
    session.sprintName = data.sprintName;
    session.title = data.title || data.sprintName;
    session.date = data.date ?? new Date();
    session.sentimentScore = data.sentimentScore ?? 5.0;
    session.totalPointsCompleted = data.totalPointsCompleted ?? 0;
    session.totalPointsPlanned = data.totalPointsPlanned ?? 0;
    session.status = 'IN_PROGRESS';
    session.createdById = userId;

    return await this.retroSessionRepository.create(session);
  }
}
