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
    const targetRole = new Role();
    targetRole.workspaceId = 'ws1';
    targetRole.name = 'CustomRole';

    roleRepoMock.findById.mockResolvedValue(targetRole);
    memberRepoMock.findByRole.mockResolvedValue([]);
    roleRepoMock.deleteById.mockResolvedValue(true);

    await useCase.execute('r2', 'ws1');

    expect(roleRepoMock.deleteById).toHaveBeenCalledWith('r2');
  });
});
