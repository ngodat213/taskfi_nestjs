import { Injectable, NotFoundException } from '@nestjs/common';

import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';

@Injectable()
export class UpdateGroupUseCase {
  constructor(private readonly groupRepository: IGroupRepository) {}

  async execute(
    id: string,
    name?: string,
    description?: string,
    logoPublicId?: string,
  ): Promise<Group> {
    const group = await this.groupRepository.findById(id);
    if (!group) {
      throw new NotFoundException('group.error.NOT_FOUND');
    }

    const updateData: Partial<Group> = {};
    if (name !== undefined) {
      updateData.name = name;
    }
    if (description !== undefined) {
      updateData.description = description;
    }
    if (logoPublicId !== undefined) {
      updateData.logoPublicId = logoPublicId;
    }

    const updated = await this.groupRepository.update(id, updateData);
    if (!updated) {
      throw new NotFoundException('group.error.NOT_FOUND');
    }
    return updated;
  }
}
