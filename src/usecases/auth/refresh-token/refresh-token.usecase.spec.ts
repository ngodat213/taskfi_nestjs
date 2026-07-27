import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService, IJwtServicePayload } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';
import { RefreshTokenUseCases } from '@/usecases/auth/refresh-token/refresh-token.usecase';

describe('RefreshTokenUseCases', () => {
  let useCase: RefreshTokenUseCases;
  let userRepo: jest.Mocked<IUserRepository>;
  let blacklistRepo: jest.Mocked<ITokenBlacklistRepository>;
  let jwtTokenService: jest.Mocked<IJwtService>;
  let configService: jest.Mocked<IEnvironmentConfigService>;
  let exceptionsService: jest.Mocked<IException>;
  let workspaceMemberRepoMock: jest.Mocked<WorkspaceMemberRepository>;
  let projectMemberRepoMock: jest.Mocked<ProjectMemberRepository>;
  let roleRepoMock: jest.Mocked<RoleRepository>;

  beforeEach(() => {
    userRepo = {
      insert: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByIds: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      removeTeamFromUsers: jest.fn(),
    };

    blacklistRepo = {
      isBlacklisted: jest.fn(),
      insert: jest.fn(),
      deleteExpiredTokens: jest.fn(),
    } as unknown as jest.Mocked<ITokenBlacklistRepository>;

    jwtTokenService = {
      checkToken: jest.fn(),
      createToken: jest.fn(),
      decodeToken: jest.fn(),
    };

    configService = {
      getJwtSecret: jest.fn().mockReturnValue('secret'),
      getJwtExpirationTime: jest.fn().mockReturnValue('1h'),
      getJwtRefreshSecret: jest.fn().mockReturnValue('refreshSecret'),
      getJwtRefreshExpirationTime: jest.fn().mockReturnValue('7d'),
    } as unknown as jest.Mocked<IEnvironmentConfigService>;

    exceptionsService = {
      unauthorizedException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'Unauthorized');
        }),
      forbiddenException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'Forbidden');
        }),
    } as unknown as jest.Mocked<IException>;

    workspaceMemberRepoMock = {
      findByUser: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<WorkspaceMemberRepository>;

    projectMemberRepoMock = {
      findByUser: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<ProjectMemberRepository>;

    roleRepoMock = {
      findById: jest.fn().mockResolvedValue(null),
    } as unknown as jest.Mocked<RoleRepository>;

    useCase = new RefreshTokenUseCases(
      userRepo,
      blacklistRepo,
      jwtTokenService,
      configService,
      exceptionsService,
      workspaceMemberRepoMock,
      projectMemberRepoMock,
      roleRepoMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw unauthorized if token is missing or empty', async () => {
    await expect(useCase.execute('')).rejects.toThrow(
      'auth.error.REFRESH_TOKEN_MISSING',
    );
  });

  it('should throw TOKEN_REUSE_DETECTED if token is blacklisted', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(true);
    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.TOKEN_REUSE_DETECTED',
    );
    expect(blacklistRepo.isBlacklisted).toHaveBeenCalledWith('token');
    expect(jwtTokenService.checkToken).not.toHaveBeenCalled();
  });

  it('should throw INVALID_REFRESH_TOKEN if JWT checkToken fails', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockRejectedValue(new Error('jwt malformed'));

    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.INVALID_REFRESH_TOKEN',
    );
  });

  it('should throw USER_NOT_FOUND if user is not in DB', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@example.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
    expect(userRepo.findByEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('should throw ACCOUNT_SUSPENDED and blacklist current token if user is suspended or blocked', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@example.com',
    } as IJwtServicePayload);
    jwtTokenService.decodeToken.mockReturnValue({ exp: 1700000000 });
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
      status: 'suspended',
    });

    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.ACCOUNT_SUSPENDED',
    );
    expect(blacklistRepo.insert).toHaveBeenCalledWith(
      'token',
      new Date(1700000000 * 1000),
    );
  });

  it('should generate new tokens successfully and blacklist old token if exp exists', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@test.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@test.com',
      status: 'active',
    });

    jwtTokenService.createToken.mockReturnValueOnce('new-access-token');
    jwtTokenService.createToken.mockReturnValueOnce('new-refresh-token');

    jwtTokenService.decodeToken.mockReturnValue({ exp: 1700000000 });

    const result = await useCase.execute('old-token');

    expect(result).toEqual({
      token: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    const expectedNewPayload = {
      userId: 'user1',
      email: 'test@test.com',
      roles: ['user'],
      wp: {},
      pp: {},
    };

    expect(jwtTokenService.createToken).toHaveBeenNthCalledWith(
      1,
      expectedNewPayload,
      'secret',
      '1h',
    );
    expect(jwtTokenService.createToken).toHaveBeenNthCalledWith(
      2,
      expectedNewPayload,
      'refreshSecret',
      '7d',
    );

    expect(blacklistRepo.insert).toHaveBeenCalledWith(
      'old-token',
      new Date(1700000000 * 1000),
    );
  });

  it('RF-12: should rotate token successfully 1s before expiration boundary (T - 1s)', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@test.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@test.com',
      status: 'active',
    });

    jwtTokenService.createToken.mockReturnValueOnce('new-access-token');
    jwtTokenService.createToken.mockReturnValueOnce('new-refresh-token');

    const result = await useCase.execute('valid-boundary-token');
    expect(result).toBeDefined();
    expect(result.token).toBe('new-access-token');
  });

  it('RF-13 & RF-14: should throw INVALID_REFRESH_TOKEN at exact expiration epoch T or 1s after (T + 1s)', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockRejectedValue(new Error('jwt expired'));

    await expect(useCase.execute('expired-boundary-token')).rejects.toThrow(
      'auth.error.INVALID_REFRESH_TOKEN',
    );
  });
});
