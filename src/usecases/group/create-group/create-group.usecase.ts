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
    logoUrl?: string,
  ): Promise<Group> {
    const group = new Group();
    group.workspaceId = workspaceId;
    group.name = name;
    group.description = description;
    group.logoUrl = logoUrl;

    return this.groupRepository.insert(group);
  }
}
