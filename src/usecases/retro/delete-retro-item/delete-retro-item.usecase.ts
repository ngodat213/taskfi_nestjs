import { Injectable, NotFoundException } from '@nestjs/common';

import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';

@Injectable()
export class DeleteRetroItemUseCase {
  constructor(private readonly retroItemRepository: IRetroItemRepository) {}

  async execute(itemId: string): Promise<void> {
    const item = await this.retroItemRepository.findById(itemId);
    if (!item) {
      throw new NotFoundException('retro.error.ITEM_NOT_FOUND');
    }
    await this.retroItemRepository.delete(itemId);
  }
}
