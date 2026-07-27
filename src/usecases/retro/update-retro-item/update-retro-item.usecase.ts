import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroItem } from '@/domain/model/retro-item';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';

@Injectable()
export class UpdateRetroItemUseCase {
  constructor(private readonly retroItemRepository: IRetroItemRepository) {}

  async execute(
    itemId: string,
    data: {
      title?: string;
      description?: string;
      tags?: string[];
      completed?: boolean;
      assigneeId?: string;
      dueDate?: Date;
    },
  ): Promise<RetroItem> {
    const updated = await this.retroItemRepository.update(itemId, data);
    if (!updated) {
      throw new NotFoundException('retro.error.ITEM_NOT_FOUND');
    }
    return updated;
  }
}
