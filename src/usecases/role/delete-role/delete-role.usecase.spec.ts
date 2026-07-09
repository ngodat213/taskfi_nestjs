import { DeleteRoleUseCase } from '@/usecases/role/delete-role/delete-role.usecase';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { WorkspaceMember } from '@/domain/model/workspaceMember';

describe('DeleteRoleUseCase', () => {
  let useCase: DeleteRoleUseCase;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    roleRepoMock = {
      findById: jest.fn(),
      deleteById: jest.fn(),
    } as unknown as jest.Mocked<IRoleRepository>;

    memberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
      findByRole: jest.fn(),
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

    useCase = new DeleteRoleUseCase(
      roleRepoMock,
      memberRepoMock,
      exceptionsServiceMock,
    );
  });

  it('should delete role', async () => {
    const mockMember = new WorkspaceMember();
    mockMember.roleId = 'r1';
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(mockMember);

    const userRole = new Role();
    userRole.permissions = ['workspace:update'];

    const targetRole = new Role();
    targetRole.workspaceId = 'ws1';
    targetRole.name = 'CustomRole';

    roleRepoMock.findById.mockImplementation((id: string) => {
      if (id === 'r1') {
        return Promise.resolve(userRole);
      }
      if (id === 'r2') {
        return Promise.resolve(targetRole);
      }
      return Promise.resolve(null);
    });

    memberRepoMock.findByRole.mockResolvedValue([]);
    roleRepoMock.deleteById.mockResolvedValue(true);

    await useCase.execute('r2', 'ws1', 'u1');

    expect(roleRepoMock.deleteById).toHaveBeenCalledWith('r2');
  });
});
