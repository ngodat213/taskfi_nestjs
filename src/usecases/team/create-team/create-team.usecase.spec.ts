import { CreateTeamUseCase } from '@/usecases/team/create-team/create-team.usecase';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Team } from '@/domain/model/team';
import { Workspace } from '@/domain/model/workspace';

describe('CreateTeamUseCase', () => {
  let useCase: CreateTeamUseCase;
  let teamRepo: jest.Mocked<ITeamRepository>;
  let workspaceRepo: jest.Mocked<IWorkspaceRepository>;
  let exceptionsService: jest.Mocked<IException>;

  beforeEach(() => {
    teamRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    workspaceRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByIdsWithPagination: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    exceptionsService = {
      badRequestException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'BadRequest');
        }),
      notFoundException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'NotFound');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new CreateTeamUseCase(teamRepo, workspaceRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw bad request if name is empty', async () => {
    await expect(useCase.execute('ws-1', '')).rejects.toThrow(
      'team.error.NAME_REQUIRED',
    );
  });

  it('should throw bad request if workspaceId is empty', async () => {
    await expect(useCase.execute('', 'Team A')).rejects.toThrow(
      'team.error.WORKSPACE_ID_REQUIRED',
    );
  });

  it('should throw not found if workspace does not exist', async () => {
    workspaceRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('ws-invalid', 'Team A')).rejects.toThrow(
      'workspace.error.NOT_FOUND',
    );
  });

  it('should create team successfully', async () => {
    const mockWorkspace = new Workspace();
    mockWorkspace.id = 'ws-1';
    workspaceRepo.findById.mockResolvedValue(mockWorkspace);

    const mockTeam = new Team();
    mockTeam.id = 't-1';
    mockTeam.name = 'Team A';
    mockTeam.workspaceId = 'ws-1';
    mockTeam.description = 'Desc';

    teamRepo.insert.mockResolvedValue(mockTeam);

    const result = await useCase.execute('ws-1', 'Team A', 'Desc');

    expect(teamRepo.insert).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockTeam);
  });
});
