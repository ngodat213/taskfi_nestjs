import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { Workspace } from '@/domain/model/workspace';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { CreateRoleUseCase } from '@/usecases/role/create-role/create-role.usecase';

describe('CreateRoleUseCase', () => {
  let useCase: CreateRoleUseCase;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let wsRepoMock: jest.Mocked<IWorkspaceRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    roleRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByName: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    wsRepoMock = {
      findById: jest.fn(),
      insert: jest.fn(),
      findAll: jest.fn(),
      findByIdsWithPagination: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    memberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
      insert: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    exceptionsServiceMock = {
      badRequestException: jest
        .fn()
        .mockImplementation((d?: { message?: string }) => {
          throw new Error(d?.message);
        }),
      notFoundException: jest
        .fn()
        .mockImplementation((d?: { message?: string }) => {
          throw new Error(d?.message);
        }),
      forbiddenException: jest
        .fn()
        .mockImplementation((d?: { message?: string }) => {
          throw new Error(d?.message);
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new CreateRoleUseCase(
      roleRepoMock,
      wsRepoMock,
      memberRepoMock,
      exceptionsServiceMock,
    );
  });

  it('should create role', async () => {
    wsRepoMock.findById.mockResolvedValue(new Workspace());

    const mockMember = new WorkspaceMember();
    mockMember.roleId = 'r1';
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(mockMember);

    const userRole = new Role();
    userRole.permissions = ['workspace:update'];
    roleRepoMock.findById.mockResolvedValue(userRole);
    roleRepoMock.findByName.mockResolvedValue(null);
    roleRepoMock.insert.mockResolvedValue(new Role());

    await useCase.execute('ws1', 'Admin', 'desc', ['p1'], 'u1');

    expect(roleRepoMock.insert).toHaveBeenCalled();
  });
});
