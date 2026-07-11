import { Workspace } from '@/domain/model/workspace';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { GetWorkspacesUseCase } from '@/usecases/workspace/get-workspaces/get-workspaces.usecase';

describe('GetWorkspacesUseCase', () => {
  let useCase: GetWorkspacesUseCase;
  let workspaceRepo: jest.Mocked<IWorkspaceRepository>;
  let memberRepo: jest.Mocked<IWorkspaceMemberRepository>;

  beforeEach(() => {
    workspaceRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByIdsWithPagination: jest.fn(),
    };

    memberRepo = {
      insert: jest.fn(),
      deleteByWorkspaceId: jest.fn(),
      findByWorkspaceAndUser: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    useCase = new GetWorkspacesUseCase(workspaceRepo, memberRepo);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return empty list if no workspaces', async () => {
    workspaceRepo.findByIdsWithPagination.mockResolvedValue({
      data: [],
      total: 0,
    });
    memberRepo.findByUser.mockResolvedValue([]);
    const result = await useCase.execute('user-1', 1, 10);
    expect(result.data).toEqual([]);
    expect(result.total).toEqual(0);
    expect(workspaceRepo.findByIdsWithPagination).toHaveBeenCalledTimes(0);
  });

  it('should return list of workspaces', async () => {
    const w1 = new Workspace();
    w1.id = '1';
    w1.name = 'W1';
    const w2 = new Workspace();
    w2.id = '2';
    w2.name = 'W2';

    workspaceRepo.findByIdsWithPagination.mockResolvedValue({
      data: [w1, w2],
      total: 2,
    });
    memberRepo.findByUser.mockResolvedValue([
      { workspaceId: '1' } as WorkspaceMember,
      { workspaceId: '2' } as WorkspaceMember,
    ]);
    const result = await useCase.execute('user-1', 1, 10);
    expect(result.data).toEqual([w1, w2]);
    expect(result.total).toEqual(2);
    expect(workspaceRepo.findByIdsWithPagination).toHaveBeenCalledTimes(1);
  });
});
