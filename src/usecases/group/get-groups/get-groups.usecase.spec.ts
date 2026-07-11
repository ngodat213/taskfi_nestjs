import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { GetGroupsUseCase } from '@/usecases/group/get-groups/get-groups.usecase';

describe('GetGroupsUseCase', () => {
  let useCase: GetGroupsUseCase;
  let groupRepoMock: jest.Mocked<IGroupRepository>;

  beforeEach(() => {
    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    useCase = new GetGroupsUseCase(groupRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should get all groups for a workspace successfully', async () => {
    const workspaceId = 'ws1';
    const group1 = new Group();
    group1.id = 'group1';
    const group2 = new Group();
    group2.id = 'group2';

    groupRepoMock.findByWorkspaceId.mockResolvedValue([group1, group2]);

    const result = await useCase.execute(workspaceId);

    expect(result).toEqual([group1, group2]);
    expect(groupRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      workspaceId,
      undefined,
    );
  });

  it('should pass search param to repository', async () => {
    const workspaceId = 'ws1';
    const search = 'test';
    const group1 = new Group();
    group1.id = 'group1';

    groupRepoMock.findByWorkspaceId.mockResolvedValue([group1]);

    const result = await useCase.execute(workspaceId, search);

    expect(result).toEqual([group1]);
    expect(groupRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      workspaceId,
      search,
    );
  });

  it('should return empty array if no groups exist for workspace', async () => {
    groupRepoMock.findByWorkspaceId.mockResolvedValue([]);

    const result = await useCase.execute('invalid_ws');

    expect(result).toEqual([]);
  });
});
