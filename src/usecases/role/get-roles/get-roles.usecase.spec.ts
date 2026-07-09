import { GetRolesUseCase } from '@/usecases/role/get-roles/get-roles.usecase';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Workspace } from '@/domain/model/workspace';
import { WorkspaceMember } from '@/domain/model/workspaceMember';

describe('GetRolesUseCase', () => {
  let useCase: GetRolesUseCase;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let wsRepoMock: jest.Mocked<IWorkspaceRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    roleRepoMock = {
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
    } as unknown as jest.Mocked<IRoleRepository>;

    wsRepoMock = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceRepository>;

    memberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    exceptionsServiceMock = {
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

    useCase = new GetRolesUseCase(
      roleRepoMock,
      wsRepoMock,
      memberRepoMock,
      exceptionsServiceMock,
    );
  });

  it('should return roles', async () => {
    wsRepoMock.findById.mockResolvedValue(new Workspace());
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(
      new WorkspaceMember(),
    );
    roleRepoMock.findWithPagination.mockResolvedValue({ data: [], total: 0 });

    const roles = await useCase.execute('ws1', 'u1', 1, 10);

    expect(roles.data).toEqual([]);
    expect(roles.total).toBe(0);
    expect(roleRepoMock.findWithPagination).toHaveBeenCalledWith(
      'ws1',
      1,
      10,
      undefined,
    );
  });
});
