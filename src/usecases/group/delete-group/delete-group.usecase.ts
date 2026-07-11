import { Injectable, NotFoundException } from '@nestjs/common';

import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';

@Injectable()
export class DeleteGroupUseCase {
  constructor(private readonly groupRepository: IGroupRepository) {}

  async execute(id: string): Promise<void> {
    const group = await this.groupRepository.findById(id);
    if (!group) {
      throw new NotFoundException('group.error.NOT_FOUND');
    }

    await this.groupRepository.deleteById(id);
  }
}
