import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { Workspace } from '@/domain/model/workspace';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { CreateWorkspaceUseCase } from '@/usecases/workspace/create-workspace/create-workspace.usecase';

describe('CreateWorkspaceUseCase', () => {
  let useCase: CreateWorkspaceUseCase;
  let workspaceRepo: jest.Mocked<IWorkspaceRepository>;
  let exceptionsService: jest.Mocked<IException>;
  let mediaRepo: jest.Mocked<IMediaRepository>;
  let roleRepo: jest.Mocked<IRoleRepository>;
  let memberRepo: jest.Mocked<IWorkspaceMemberRepository>;
  let workspaceConfigRepo: jest.Mocked<IWorkspaceConfigRepository>;
  let systemConfigRepo: jest.Mocked<ISystemConfigRepository>;

  beforeEach(() => {
    workspaceRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByIdsWithPagination: jest.fn(),
    };

    mediaRepo = {
      create: jest.fn(),
      updateStatusByPublicId: jest.fn(),
      findPendingBeforeDate: jest.fn(),
      deleteById: jest.fn(),
      findByPublicId: jest.fn(),
    };

    roleRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByName: jest.fn(),
      findWithPagination: jest.fn(),
    };

    memberRepo = {
      insert: jest.fn(),
      update: jest.fn(),
      getMemberStats: jest.fn(),
      findByWorkspaceAndUser: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
    };

    workspaceConfigRepo = {
      findByWorkspaceId: jest.fn(),
      createOrUpdate: jest.fn(),
    };

    systemConfigRepo = {
      findByKey: jest.fn(),
      createOrUpdate: jest.fn(),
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
      roleRepo,
      memberRepo,
      workspaceConfigRepo,
      systemConfigRepo,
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
    mockWorkspace.logoPublicId = 'logo123';

    workspaceRepo.insert.mockResolvedValue(mockWorkspace);
    const newRole = new Role();
    newRole.id = 'r-1';
    roleRepo.insert.mockResolvedValue(newRole);

    const result = await useCase.execute(
      'My Workspace',
      'owner-1',
      'https://logo.com',
    );

    expect(workspaceRepo.insert).toHaveBeenCalledTimes(1);
    expect(workspaceRepo.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'My Workspace',
        logoPublicId: 'https://logo.com',
      }),
    );
    expect(result).toEqual(mockWorkspace);
  });
});
