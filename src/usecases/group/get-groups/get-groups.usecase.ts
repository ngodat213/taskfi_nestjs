import { Injectable } from '@nestjs/common';

import { Group } from '@/domain/model/group';
import { IGroupMemberRepository } from '@/domain/repositories/groupMemberRepository.interface';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

@Injectable()
export class GetGroupsUseCase {
  constructor(
    private readonly groupRepository: IGroupRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly groupMemberRepository: IGroupMemberRepository,
  ) {}

  async execute(
    workspaceId: string,
    userId: string,
    search?: string,
  ): Promise<Group[]> {
    // 1. Fetch user's workspace member record to get their role
    const workspaceMember =
      await this.workspaceMemberRepository.findByWorkspaceAndUser(
        workspaceId,
        userId,
      );

    if (!workspaceMember) {
      return [];
    }

    let hasReadAccessToAll = false;

    if (workspaceMember.roleId) {
      const role = await this.roleRepository.findById(workspaceMember.roleId);
      if (role) {
        if (role.name === 'Owner' || role.permissions.includes('group:read')) {
          hasReadAccessToAll = true;
        }
      }
    } else {
      hasReadAccessToAll = true;
    }

    // 2. Fetch groups
    if (hasReadAccessToAll) {
      return this.groupRepository.findByWorkspaceId(workspaceId, search);
    } else {
      // Find which groups the user is a member of
      const userGroupMemberships =
        await this.groupMemberRepository.findByUser(userId);
      const userGroupIds = userGroupMemberships.map(
        (membership) => membership.groupId,
      );

      const allWorkspaceGroups = await this.groupRepository.findByWorkspaceId(
        workspaceId,
        search,
      );

      if (userGroupIds.length === 0) {
        return allWorkspaceGroups;
      }

      return allWorkspaceGroups.filter((group) =>
        userGroupIds.includes(group.id as string),
      );
    }
  }
}
