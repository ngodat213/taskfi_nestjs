import { GetGroupUseCase } from '@/usecases/group/get-group/get-group.usecase';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { Group } from '@/domain/model/group';

describe('GetGroupUseCase', () => {
  let useCase: GetGroupUseCase;
  let groupRepoMock: jest.Mocked<IGroupRepository>;

  beforeEach(() => {
    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    useCase = new GetGroupUseCase(groupRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should get group successfully', async () => {
    const groupId = 'group1';
    const group = new Group();
    group.id = groupId;

    groupRepoMock.findById.mockResolvedValue(group);

    const result = await useCase.execute(groupId);

    expect(result).toEqual(group);
    expect(groupRepoMock.findById).toHaveBeenCalledWith(groupId);
  });

  it('should throw NotFoundException if group does not exist', async () => {
    groupRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('invalid_id')).rejects.toThrow(
      'group.error.NOT_FOUND',
    );
  });
});
