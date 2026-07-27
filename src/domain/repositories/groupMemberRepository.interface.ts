import { GroupMember } from '@/domain/model/group-member';

export interface IGroupMemberRepository {
  insert(member: GroupMember): Promise<GroupMember>;
  findByGroup(groupId: string): Promise<GroupMember[]>;
  findByUser(userId: string): Promise<GroupMember[]>;
  findByGroupAndUser(
    groupId: string,
    userId: string,
  ): Promise<GroupMember | null>;
  deleteByGroupAndUser(groupId: string, userId: string): Promise<void>;
}
