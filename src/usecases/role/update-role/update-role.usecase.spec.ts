import { UpdateRoleUseCase } from '@/usecases/role/update-role/update-role.usecase';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { WorkspaceMember } from '@/domain/model/workspaceMember';

describe('UpdateRoleUseCase', () => {
  let useCase: UpdateRoleUseCase;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    roleRepoMock = {
      findById: jest.fn(),
      findByName: jest.fn(),
      findWithPagination: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<IRoleRepository>;

    memberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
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

    useCase = new UpdateRoleUseCase(
      roleRepoMock,
      memberRepoMock,
      exceptionsServiceMock,
    );
  });

  it('should update role', async () => {
    const mockMember = new WorkspaceMember();
    mockMember.roleId = 'r1';
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(mockMember);

    const userRole = new Role();
    userRole.permissions = ['workspace:update'];

    const targetRole = new Role();
    targetRole.workspaceId = 'ws1';
    targetRole.name = 'OldName';

    roleRepoMock.findById.mockImplementation((id: string) => {
      if (id === 'r1') {
        return Promise.resolve(userRole);
      }
      if (id === 'r2') {
        return Promise.resolve(targetRole);
      }
      return Promise.resolve(null);
    });

    roleRepoMock.findByName.mockResolvedValue(null);
    roleRepoMock.update.mockResolvedValue(targetRole);

    await useCase.execute('r2', 'ws1', 'u1', { name: 'NewName' });

    expect(roleRepoMock.update).toHaveBeenCalled();
    expect(targetRole.name).toBe('NewName');
  });
});
