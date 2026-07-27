import { Injectable } from '@nestjs/common';

import { RetroComment } from '@/domain/model/retro-comment';
import { IRetroCommentRepository } from '@/domain/repositories/retroCommentRepository.interface';

@Injectable()
export class GetRetroCommentsUseCase {
  constructor(
    private readonly retroCommentRepository: IRetroCommentRepository,
  ) {}

  async execute(itemId: string): Promise<RetroComment[]> {
    return await this.retroCommentRepository.findByItemId(itemId);
  }
}
