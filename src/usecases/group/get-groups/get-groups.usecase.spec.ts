import { Group } from '@/domain/model/group';
import { GroupMember } from '@/domain/model/group-member';
import { Role } from '@/domain/model/role';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IGroupMemberRepository } from '@/domain/repositories/groupMemberRepository.interface';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { GetGroupsUseCase } from '@/usecases/group/get-groups/get-groups.usecase';

describe('GetGroupsUseCase', () => {
  let useCase: GetGroupsUseCase;
  let groupRepoMock: jest.Mocked<IGroupRepository>;
  let workspaceMemberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let groupMemberRepoMock: jest.Mocked<IGroupMemberRepository>;

  beforeEach(() => {
    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    workspaceMemberRepoMock = {
      insert: jest.fn(),
      findByWorkspaceAndUser: jest.fn(),
      update: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      getMemberStats: jest.fn(),
      findWithPagination: jest.fn(),
      deleteById: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    roleRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findDefaultRole: jest.fn(),
    } as unknown as jest.Mocked<IRoleRepository>;

    groupMemberRepoMock = {
      insert: jest.fn(),
      findByGroup: jest.fn(),
      findByUser: jest.fn(),
      findByGroupAndUser: jest.fn(),
      deleteByGroupAndUser: jest.fn(),
    };

    useCase = new GetGroupsUseCase(
      groupRepoMock,
      workspaceMemberRepoMock,
      roleRepoMock,
      groupMemberRepoMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should get all groups if user is Owner', async () => {
    const workspaceId = 'ws1';
    const userId = 'user1';

    const wsMember = new WorkspaceMember();
    wsMember.roleId = 'role1';
    workspaceMemberRepoMock.findByWorkspaceAndUser.mockResolvedValue(wsMember);

    const ownerRole = new Role();
    ownerRole.name = 'Owner';
    ownerRole.permissions = [];
    roleRepoMock.findById.mockResolvedValue(ownerRole);

    const group1 = new Group();
    group1.id = 'group1';
    const group2 = new Group();
    group2.id = 'group2';

    groupRepoMock.findByWorkspaceId.mockResolvedValue([group1, group2]);

    const result = await useCase.execute(workspaceId, userId);

    expect(result).toEqual([group1, group2]);
    expect(groupRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      workspaceId,
      undefined,
    );
  });

  it('should get all groups if user has group:read permission', async () => {
    const workspaceId = 'ws1';
    const userId = 'user1';

    const wsMember = new WorkspaceMember();
    wsMember.roleId = 'role1';
    workspaceMemberRepoMock.findByWorkspaceAndUser.mockResolvedValue(wsMember);

    const memberRole = new Role();
    memberRole.name = 'Member';
    memberRole.permissions = ['group:read'];
    roleRepoMock.findById.mockResolvedValue(memberRole);

    const group1 = new Group();
    group1.id = 'group1';

    groupRepoMock.findByWorkspaceId.mockResolvedValue([group1]);

    const result = await useCase.execute(workspaceId, userId);

    expect(result).toEqual([group1]);
    expect(groupRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      workspaceId,
      undefined,
    );
  });

  it('should filter groups if user does not have read all permission', async () => {
    const workspaceId = 'ws1';
    const userId = 'user1';

    const wsMember = new WorkspaceMember();
    wsMember.roleId = 'role1';
    workspaceMemberRepoMock.findByWorkspaceAndUser.mockResolvedValue(wsMember);

    const memberRole = new Role();
    memberRole.name = 'Member';
    memberRole.permissions = [];
    roleRepoMock.findById.mockResolvedValue(memberRole);

    const membership1 = new GroupMember();
    membership1.groupId = 'group1';
    groupMemberRepoMock.findByUser.mockResolvedValue([membership1]);

    const group1 = new Group();
    group1.id = 'group1';
    const group2 = new Group();
    group2.id = 'group2';

    groupRepoMock.findByWorkspaceId.mockResolvedValue([group1, group2]);

    const result = await useCase.execute(workspaceId, userId);

    // Should only return group1 because user is only a member of group1
    expect(result).toEqual([group1]);
  });
});
