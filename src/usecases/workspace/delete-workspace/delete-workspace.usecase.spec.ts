import { DeleteWorkspaceUseCase } from '@/usecases/workspace/delete-workspace/delete-workspace.usecase';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Workspace } from '@/domain/model/workspace';

describe('DeleteWorkspaceUseCase', () => {
  let useCase: DeleteWorkspaceUseCase;
  let workspaceRepo: jest.Mocked<IWorkspaceRepository>;
  let exceptionsService: jest.Mocked<IException>;

  beforeEach(() => {
    workspaceRepo = {
      insert: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    exceptionsService = {
      badRequestException: jest.fn(),
      internalServerErrorException: jest.fn(),
      forbiddenException: jest.fn((data?: { message: string }) => {
        throw new Error(data?.message ?? 'Forbidden');
      }),
      unauthorizedException: jest.fn(),
      notFoundException: jest.fn((data?: { message: string }) => {
        throw new Error(data?.message ?? 'NotFound');
      }),
    } as unknown as jest.Mocked<IException>;

    useCase = new DeleteWorkspaceUseCase(workspaceRepo, exceptionsService);
  });

  it('should throw not found if workspace does not exist', async () => {
    workspaceRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('ws-1', 'user-1')).rejects.toThrow(
      'workspace.error.NOT_FOUND',
    );
  });

  it('should throw forbidden if user is not the owner', async () => {
    const ws = new Workspace();
    ws.id = 'ws-1';
    ws.ownerId = 'owner-2';
    workspaceRepo.findById.mockResolvedValue(ws);

    await expect(useCase.execute('ws-1', 'user-1')).rejects.toThrow(
      'workspace.error.FORBIDDEN_DELETE',
    );
  });

  it('should delete workspace if user is owner', async () => {
    const ws = new Workspace();
    ws.id = 'ws-1';
    ws.ownerId = 'user-1';
    workspaceRepo.findById.mockResolvedValue(ws);

    await useCase.execute('ws-1', 'user-1');
    expect(workspaceRepo.deleteById).toHaveBeenCalledWith('ws-1');
  });
});
