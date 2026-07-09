import { UpdateWorkspaceUseCase } from '@/usecases/workspace/update-workspace/update-workspace.usecase';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { Workspace } from '@/domain/model/workspace';
import { Role } from '@/domain/model/role';
import { WorkspaceMember } from '@/domain/model/workspaceMember';

describe('UpdateWorkspaceUseCase', () => {
  let useCase: UpdateWorkspaceUseCase;
  let workspaceRepoMock: jest.Mocked<IWorkspaceRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;

  beforeEach(() => {
    workspaceRepoMock = {
      findById: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceRepository>;

    exceptionsServiceMock = {
      notFoundException: jest.fn().mockImplementation(() => {
        throw new Error('workspace.error.NOT_FOUND');
      }),
      forbiddenException: jest.fn().mockImplementation(() => {
        throw new Error('Forbidden');
      }),
    } as unknown as jest.Mocked<IException>;

    roleRepoMock = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<IRoleRepository>;

    memberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    useCase = new UpdateWorkspaceUseCase(
      workspaceRepoMock,
      exceptionsServiceMock,
      roleRepoMock,
      memberRepoMock,
    );
  });

  it('should update workspace if user has permission', async () => {
    const mockWs = new Workspace();
    mockWs.id = 'ws-1';
    mockWs.name = 'Old';
    workspaceRepoMock.findById.mockResolvedValue(mockWs);
    workspaceRepoMock.update.mockResolvedValue(mockWs);

    const mockMember = new WorkspaceMember();
    mockMember.roleId = 'role-1';
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(mockMember);

    const mockRole = new Role();
    mockRole.permissions = ['workspace:update'];
    roleRepoMock.findById.mockResolvedValue(mockRole);

    await useCase.execute('user-1', 'ws-1', { name: 'New' });

    expect(mockWs.name).toBe('New');
    expect(workspaceRepoMock.update).toHaveBeenCalledWith(mockWs);
  });

  it('should throw if workspace not found', async () => {
    workspaceRepoMock.findById.mockResolvedValue(null);
    await expect(useCase.execute('user-1', 'ws-1', {})).rejects.toThrow(
      'workspace.error.NOT_FOUND',
    );
  });

  it('should throw if not a member', async () => {
    workspaceRepoMock.findById.mockResolvedValue(new Workspace());
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(null);
    await expect(useCase.execute('user-1', 'ws-1', {})).rejects.toThrow(
      'Forbidden',
    );
  });

  it('should throw if role lacks permission', async () => {
    workspaceRepoMock.findById.mockResolvedValue(new Workspace());
    const mockMember = new WorkspaceMember();
    mockMember.roleId = 'role-1';
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(mockMember);

    const mockRole = new Role();
    mockRole.permissions = []; // no update permission
    roleRepoMock.findById.mockResolvedValue(mockRole);

    await expect(useCase.execute('user-1', 'ws-1', {})).rejects.toThrow(
      'Forbidden',
    );
  });
});
