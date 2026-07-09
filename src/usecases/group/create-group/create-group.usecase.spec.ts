import { CreateGroupUseCase } from '@/usecases/group/create-group/create-group.usecase';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { Group } from '@/domain/model/group';

describe('CreateGroupUseCase', () => {
  let useCase: CreateGroupUseCase;
  let groupRepoMock: jest.Mocked<IGroupRepository>;

  beforeEach(() => {
    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    useCase = new CreateGroupUseCase(groupRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a new group successfully', async () => {
    const workspaceId = 'ws1';
    const name = 'New Group';
    const description = 'Group description';

    const savedGroup = new Group();
    savedGroup.id = 'group1';
    savedGroup.workspaceId = workspaceId;
    savedGroup.name = name;
    savedGroup.description = description;

    groupRepoMock.insert.mockResolvedValue(savedGroup);

    const result = await useCase.execute(workspaceId, name, description);

    expect(result).toEqual(savedGroup);
    expect(groupRepoMock.insert).toHaveBeenCalledTimes(1);
    expect(groupRepoMock.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        workspaceId,
        name,
        description,
      }),
    );
  });
});
