import { UpdateGroupUseCase } from '@/usecases/group/update-group/update-group.usecase';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { Group } from '@/domain/model/group';

describe('UpdateGroupUseCase', () => {
  let useCase: UpdateGroupUseCase;
  let groupRepoMock: jest.Mocked<IGroupRepository>;

  beforeEach(() => {
    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    useCase = new UpdateGroupUseCase(groupRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should update group successfully', async () => {
    const groupId = 'group1';
    const name = 'Updated Name';
    const description = 'Updated Description';

    const existingGroup = new Group();
    existingGroup.id = groupId;
    existingGroup.name = 'Old Name';

    const updatedGroup = new Group();
    updatedGroup.id = groupId;
    updatedGroup.name = name;
    updatedGroup.description = description;

    groupRepoMock.findById.mockResolvedValue(existingGroup);
    groupRepoMock.update.mockResolvedValue(updatedGroup);

    const result = await useCase.execute(groupId, name, description);

    expect(result).toEqual(updatedGroup);
    expect(groupRepoMock.findById).toHaveBeenCalledWith(groupId);
    expect(groupRepoMock.update).toHaveBeenCalledWith(groupId, {
      name,
      description,
    });
  });

  it('should throw NotFoundException if group does not exist', async () => {
    groupRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('invalid_id', 'Name', 'Desc')).rejects.toThrow(
      'group.error.NOT_FOUND',
    );
    expect(groupRepoMock.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException if update fails to return group', async () => {
    const groupId = 'group1';
    groupRepoMock.findById.mockResolvedValue(new Group());
    groupRepoMock.update.mockResolvedValue(null);

    await expect(useCase.execute(groupId, 'Name', 'Desc')).rejects.toThrow(
      'group.error.NOT_FOUND',
    );
  });
});
