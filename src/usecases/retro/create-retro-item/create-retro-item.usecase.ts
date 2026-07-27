import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroItem } from '@/domain/model/retro-item';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';

@Injectable()
export class CreateRetroItemUseCase {
  constructor(
    private readonly retroItemRepository: IRetroItemRepository,
    private readonly retroSessionRepository: IRetroSessionRepository,
  ) {}

  async execute(
    sessionId: string,
    data: {
      category: 'WENT_WELL' | 'TO_IMPROVE' | 'ACTION_ITEM';
      title: string;
      description?: string;
      tags?: string[];
      assigneeId?: string;
      dueDate?: Date;
    },
    userId: string,
  ): Promise<RetroItem> {
    const session = await this.retroSessionRepository.findById(sessionId);
    if (!session) {
      throw new NotFoundException('retro.error.SESSION_NOT_FOUND');
    }

    const item = new RetroItem();
    item.sessionId = sessionId;
    item.category = data.category;
    item.title = data.title;
    item.description = data.description;
    item.tags = data.tags ?? [];
    item.assigneeId = data.assigneeId;
    item.dueDate = data.dueDate;
    item.createdById = userId;

    return await this.retroItemRepository.create(item);
  }
}
