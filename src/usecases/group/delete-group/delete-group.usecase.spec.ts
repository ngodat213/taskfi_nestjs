import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { DeleteGroupUseCase } from '@/usecases/group/delete-group/delete-group.usecase';

describe('DeleteGroupUseCase', () => {
  let useCase: DeleteGroupUseCase;
  let groupRepoMock: jest.Mocked<IGroupRepository>;

  beforeEach(() => {
    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    useCase = new DeleteGroupUseCase(groupRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should delete group successfully', async () => {
    const groupId = 'group1';

    groupRepoMock.findById.mockResolvedValue(new Group());
    groupRepoMock.deleteById.mockResolvedValue(undefined);

    await useCase.execute(groupId);

    expect(groupRepoMock.findById).toHaveBeenCalledWith(groupId);
    expect(groupRepoMock.deleteById).toHaveBeenCalledWith(groupId);
  });

  it('should throw NotFoundException if group does not exist', async () => {
    groupRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('invalid_id')).rejects.toThrow(
      'group.error.NOT_FOUND',
    );
    expect(groupRepoMock.deleteById).not.toHaveBeenCalled();
  });
});
