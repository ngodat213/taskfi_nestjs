import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { User } from '@/domain/model/user';
import { Workspace } from '@/domain/model/workspace';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { InviteWorkspaceMemberUseCase } from '@/usecases/workspace/invite-workspace-member/invite-workspace-member.usecase';

describe('InviteWorkspaceMemberUseCase', () => {
  let useCase: InviteWorkspaceMemberUseCase;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let userRepoMock: jest.Mocked<IUserRepository>;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let workspaceRepoMock: jest.Mocked<IWorkspaceRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    memberRepoMock = {
      insert: jest.fn(),
      update: jest.fn(),
      findByWorkspaceAndUser: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      getMemberStats: jest.fn(),
    };

    userRepoMock = {
      insert: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByIds: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      removeTeamFromUsers: jest.fn(),
    };

    roleRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByName: jest.fn(),
      findWithPagination: jest.fn(),
    };

    workspaceRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByIdsWithPagination: jest.fn(),
    };

    exceptionsServiceMock = {
      badRequestException: jest.fn().mockImplementation(() => {
        throw new Error('Bad Request');
      }),
      notFoundException: jest.fn().mockImplementation(() => {
        throw new Error('Not Found');
      }),
      forbiddenException: jest.fn().mockImplementation(() => {
        throw new Error('Forbidden');
      }),
    } as unknown as jest.Mocked<IException>;

    useCase = new InviteWorkspaceMemberUseCase(
      memberRepoMock,
      userRepoMock,
      roleRepoMock,
      workspaceRepoMock,
      exceptionsServiceMock,
    );
  });

  it('should successfully invite a member', async () => {
    const workspace = new Workspace();
    workspace.id = 'ws1';
    workspace.name = 'Test Workspace';

    const callerMember = new WorkspaceMember();
    callerMember.roleId = 'role1';

    const callerRole = new Role();
    callerRole.permissions = ['workspace:invite'];

    const targetRole = new Role();
    targetRole.id = 'role2';
    targetRole.workspaceId = 'ws1';

    const invitedUser = new User();
    invitedUser.id = 'u2';
    invitedUser.email = 'test@example.com';

    workspaceRepoMock.findById.mockResolvedValue(workspace);

    memberRepoMock.findByWorkspaceAndUser.mockImplementation(
      (wsId: string, userId: string) => {
        if (userId === 'u1') {
          return Promise.resolve(callerMember);
        }
        if (userId === 'u2') {
          return Promise.resolve(null);
        }
        return Promise.resolve(null);
      },
    );

    roleRepoMock.findById.mockImplementation((id: string) => {
      if (id === 'role1') {
        return Promise.resolve(callerRole);
      }
      if (id === 'role2') {
        return Promise.resolve(targetRole);
      }
      return Promise.resolve(null);
    });

    userRepoMock.findByEmail.mockResolvedValue(invitedUser);

    const savedMember = new WorkspaceMember();
    savedMember.id = 'mem1';
    savedMember.workspaceId = 'ws1';
    savedMember.userId = 'u2';
    savedMember.roleId = 'role2';
    memberRepoMock.insert.mockResolvedValue(savedMember);

    const result = await useCase.execute(
      'ws1',
      'u1',
      'test@example.com',
      'role2',
    );

    expect(result).toBeDefined();
    expect(result.userId).toBe('u2');
    expect(memberRepoMock.insert).toHaveBeenCalledTimes(1);
  });
});
