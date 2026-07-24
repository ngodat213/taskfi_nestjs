import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { User } from '@/domain/model/user';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { GetWorkspaceMembersUseCase } from '@/usecases/workspace/get-workspace-members/get-workspace-members.usecase';

describe('GetWorkspaceMembersUseCase', () => {
  let useCase: GetWorkspaceMembersUseCase;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let userRepoMock: jest.Mocked<IUserRepository>;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let departmentRepoMock: jest.Mocked<IDepartmentRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    memberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      insert: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      findWithPagination: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    userRepoMock = {
      findByIds: jest.fn(),
      insert: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      removeTeamFromUsers: jest.fn(),
    };

    roleRepoMock = {
      findByWorkspaceId: jest.fn(),
      insert: jest.fn(),
      findById: jest.fn(),
      findByName: jest.fn(),
      findWithPagination: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    departmentRepoMock = {
      findByWorkspaceId: jest.fn(),
      insert: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    exceptionsServiceMock = {
      forbiddenException: jest
        .fn()
        .mockImplementation((d?: { message?: string }) => {
          throw new Error(d?.message);
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new GetWorkspaceMembersUseCase(
      memberRepoMock,
      userRepoMock,
      roleRepoMock,
      departmentRepoMock,
      exceptionsServiceMock,
    );
  });

  it('should return mapped members', async () => {
    const callerMember = new WorkspaceMember();
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(callerMember);

    const m1 = new WorkspaceMember();
    m1.id = 'm1';
    m1.userId = 'u1';
    m1.roleId = 'r1';
    m1.workspaceId = 'ws1';

    memberRepoMock.findWithPagination.mockResolvedValue({
      data: [m1],
      total: 1,
    });

    const user = new User();
    user.id = 'u1';
    user.username = 'test';
    user.email = 'test@example.com';
    userRepoMock.findByIds.mockResolvedValue([user]);

    const role = new Role();
    role.id = 'r1';
    role.name = 'Admin';
    roleRepoMock.findByWorkspaceId.mockResolvedValue([role]);

    departmentRepoMock.findByWorkspaceId.mockResolvedValue([]);

    const res = await useCase.execute('ws1', 'u1', 1, 10);

    expect(res.data).toHaveLength(1);
    expect(res.data[0].username).toBe('test');
    expect(res.data[0].roleName).toBe('Admin');
    expect(res.total).toBe(1);
  });
});
