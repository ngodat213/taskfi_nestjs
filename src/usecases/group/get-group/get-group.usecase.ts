import { Injectable, NotFoundException } from '@nestjs/common';

import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';

@Injectable()
export class GetGroupUseCase {
  constructor(private readonly groupRepository: IGroupRepository) {}

  async execute(id: string): Promise<Group> {
    const group = await this.groupRepository.findById(id);
    if (!group) {
      throw new NotFoundException('group.error.NOT_FOUND');
    }
    return group;
  }
}
