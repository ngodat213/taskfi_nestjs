import { GetWorkspacesUseCase } from '@/usecases/workspace/get-workspaces/get-workspaces.usecase';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { Workspace } from '@/domain/model/workspace';

describe('GetWorkspacesUseCase', () => {
  let useCase: GetWorkspacesUseCase;
  let workspaceRepo: jest.Mocked<IWorkspaceRepository>;

  beforeEach(() => {
    workspaceRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    useCase = new GetWorkspacesUseCase(workspaceRepo);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return empty list if no workspaces', async () => {
    workspaceRepo.findAll.mockResolvedValue([]);
    const result = await useCase.execute();
    expect(result).toEqual([]);
    expect(workspaceRepo.findAll).toHaveBeenCalledTimes(1);
  });

  it('should return list of workspaces', async () => {
    const w1 = new Workspace();
    w1.id = '1';
    w1.name = 'W1';
    const w2 = new Workspace();
    w2.id = '2';
    w2.name = 'W2';

    workspaceRepo.findAll.mockResolvedValue([w1, w2]);
    const result = await useCase.execute();
    expect(result).toEqual([w1, w2]);
    expect(workspaceRepo.findAll).toHaveBeenCalledTimes(1);
  });
});
