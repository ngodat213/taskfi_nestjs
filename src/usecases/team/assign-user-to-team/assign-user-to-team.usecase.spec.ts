import { AssignUserToTeamUseCase } from '@/usecases/team/assign-user-to-team/assign-user-to-team.usecase';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Team } from '@/domain/model/team';
import { User } from '@/domain/model/user';

describe('AssignUserToTeamUseCase', () => {
  let useCase: AssignUserToTeamUseCase;
  let teamRepo: jest.Mocked<ITeamRepository>;
  let userRepo: jest.Mocked<IUserRepository>;
  let exceptionsService: jest.Mocked<IException>;

  beforeEach(() => {
    teamRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    userRepo = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByIds: jest.fn(),
      findAll: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      removeTeamFromUsers: jest.fn(),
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

    useCase = new AssignUserToTeamUseCase(
      teamRepo,
      userRepo,
      exceptionsService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw bad request if inputs missing', async () => {
    await expect(useCase.execute('', 'u-1')).rejects.toThrow(
      'team.error.INVALID_INPUT',
    );
    await expect(useCase.execute('t-1', '')).rejects.toThrow(
      'team.error.INVALID_INPUT',
    );
  });

  it('should throw not found if team does not exist', async () => {
    teamRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid-t', 'u-1')).rejects.toThrow(
      'team.error.NOT_FOUND',
    );
  });

  it('should throw not found if user does not exist', async () => {
    teamRepo.findById.mockResolvedValue(new Team());
    userRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('t-1', 'invalid-u')).rejects.toThrow(
      'user.error.NOT_FOUND',
    );
  });

  it('should assign user to team successfully', async () => {
    const mockTeam = new Team();
    mockTeam.id = 't-1';
    teamRepo.findById.mockResolvedValue(mockTeam);

    const mockUser = new User();
    mockUser.id = 'u-1';
    userRepo.findById.mockResolvedValue(mockUser);

    await useCase.execute('t-1', 'u-1');

    expect(userRepo.update).toHaveBeenCalledTimes(1);
    expect(userRepo.update).toHaveBeenCalledWith('u-1', { team_id: 't-1' });
  });
});
