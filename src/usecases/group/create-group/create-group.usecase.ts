import { Injectable } from '@nestjs/common';

import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';

@Injectable()
export class CreateGroupUseCase {
  constructor(private readonly groupRepository: IGroupRepository) {}

  async execute(
    workspaceId: string,
    name: string,
    description?: string,
    logoPublicId?: string,
  ): Promise<Group> {
    const group = new Group();
    group.workspaceId = workspaceId;
    group.name = name;
    group.description = description;
    group.logoPublicId = logoPublicId;

    return this.groupRepository.insert(group);
  }
}
