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

    let hasReadAccessToAll = false;

    if (workspaceMember) {
      const role = await this.roleRepository.findById(workspaceMember.roleId);
      if (role) {
        if (role.name === 'Owner' || role.permissions.includes('group:read')) {
          hasReadAccessToAll = true;
        }
      }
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

      // We should still fetch the groups from the repository based on search and then filter,
      // or we can pass the groupIds to the repository if it supports it.
      // Since it doesn't currently support finding by array of IDs directly in the interface without modifying it,
      // we can fetch by workspaceId and then filter in memory (or better, update the repo later).
      const allWorkspaceGroups = await this.groupRepository.findByWorkspaceId(
        workspaceId,
        search,
      );

      return allWorkspaceGroups.filter((group) =>
        userGroupIds.includes(group.id as string),
      );
    }
  }
}
