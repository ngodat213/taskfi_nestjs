import { CreateWorkspaceUseCase } from '@/usecases/workspace/create-workspace/create-workspace.usecase';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Workspace } from '@/domain/model/workspace';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';

describe('CreateWorkspaceUseCase', () => {
  let useCase: CreateWorkspaceUseCase;
  let workspaceRepo: jest.Mocked<IWorkspaceRepository>;
  let exceptionsService: jest.Mocked<IException>;
  let mediaRepo: jest.Mocked<IMediaRepository>;

  beforeEach(() => {
    workspaceRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    mediaRepo = {
      create: jest.fn(),
      updateStatusByUrl: jest.fn(),
      findPendingBeforeDate: jest.fn(),
      deleteById: jest.fn(),
    };

    exceptionsService = {
      badRequestException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'BadRequest');
        }),
      internalServerErrorException: jest.fn(),
      forbiddenException: jest.fn(),
      unauthorizedException: jest.fn(),
      notFoundException: jest.fn(),
    } as unknown as jest.Mocked<IException>;

    useCase = new CreateWorkspaceUseCase(
      workspaceRepo,
      exceptionsService,
      mediaRepo,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw bad request if name is empty', async () => {
    await expect(useCase.execute('', 'owner-1')).rejects.toThrow(
      'workspace.error.NAME_REQUIRED',
    );
    await expect(useCase.execute('   ', 'owner-1')).rejects.toThrow(
      'workspace.error.NAME_REQUIRED',
    );
  });

  it('should create workspace successfully', async () => {
    const mockWorkspace = new Workspace();
    mockWorkspace.id = 'w-1';
    mockWorkspace.name = 'My Workspace';
    mockWorkspace.ownerId = 'owner-1';
    mockWorkspace.logoUrl = 'https://logo.com';

    workspaceRepo.insert.mockResolvedValue(mockWorkspace);

    const result = await useCase.execute(
      'My Workspace',
      'owner-1',
      'https://logo.com',
    );

    expect(workspaceRepo.insert).toHaveBeenCalledTimes(1);
    expect(workspaceRepo.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'My Workspace',
        ownerId: 'owner-1',
        logoUrl: 'https://logo.com',
      }),
    );
    expect(result).toEqual(mockWorkspace);
  });
});
