import { Injectable, NotFoundException } from '@nestjs/common';

import { RetroComment } from '@/domain/model/retro-comment';
import { IRetroCommentRepository } from '@/domain/repositories/retroCommentRepository.interface';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';

@Injectable()
export class AddRetroCommentUseCase {
  constructor(
    private readonly retroCommentRepository: IRetroCommentRepository,
    private readonly retroItemRepository: IRetroItemRepository,
  ) {}

  async execute(
    itemId: string,
    content: string,
    authorId: string,
  ): Promise<RetroComment> {
    const item = await this.retroItemRepository.findById(itemId);
    if (!item) {
      throw new NotFoundException('retro.error.ITEM_NOT_FOUND');
    }

    const comment = new RetroComment();
    comment.itemId = itemId;
    comment.content = content;
    comment.authorId = authorId;

    return await this.retroCommentRepository.create(comment);
  }
}
