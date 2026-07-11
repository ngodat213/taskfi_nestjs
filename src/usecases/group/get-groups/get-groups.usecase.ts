import { Injectable } from '@nestjs/common';

import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';

@Injectable()
export class GetGroupsUseCase {
  constructor(private readonly groupRepository: IGroupRepository) {}

  async execute(workspaceId: string, search?: string): Promise<Group[]> {
    return this.groupRepository.findByWorkspaceId(workspaceId, search);
  }
}
