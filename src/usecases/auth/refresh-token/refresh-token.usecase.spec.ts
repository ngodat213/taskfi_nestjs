import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService } from '@/domain/config/jwt.interface';
import { IJwtServicePayload } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { RefreshTokenUseCases } from '@/usecases/auth/refresh-token/refresh-token.usecase';

describe('RefreshTokenUseCases', () => {
  let useCase: RefreshTokenUseCases;
  let userRepo: jest.Mocked<IUserRepository>;
  let blacklistRepo: jest.Mocked<ITokenBlacklistRepository>;
  let jwtTokenService: jest.Mocked<IJwtService>;
  let configService: jest.Mocked<IEnvironmentConfigService>;
  let exceptionsService: jest.Mocked<IException>;
  let workspaceMemberRepoMock: any;
  let projectMemberRepoMock: any;
  let roleRepoMock: any;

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
    } as unknown as jest.Mocked<IException>;

    workspaceMemberRepoMock = {};
    projectMemberRepoMock = {};
    roleRepoMock = {};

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
    await expect(
      useCase.execute(undefined as unknown as string),
    ).rejects.toThrow('auth.error.REFRESH_TOKEN_MISSING');
    await expect(useCase.execute(null as unknown as string)).rejects.toThrow(
      'auth.error.REFRESH_TOKEN_MISSING',
    );
  });

  it('should throw unauthorized if token is blacklisted', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(true);
    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.REFRESH_TOKEN_REVOKED',
    );
    expect(blacklistRepo.isBlacklisted).toHaveBeenCalledWith('token');
    expect(jwtTokenService.checkToken).not.toHaveBeenCalled();
  });

  it('should throw unauthorized if JWT checkToken fails', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockRejectedValue(new Error('jwt malformed'));

    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.INVALID_REFRESH_TOKEN',
    );
    expect(jwtTokenService.checkToken).toHaveBeenCalledWith(
      'token',
      'refreshSecret',
    );
  });

  it('should throw unauthorized if user is not found', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@example.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.INVALID_REFRESH_TOKEN',
    );
    expect(userRepo.findByEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('should throw unauthorized if user is inactive', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@example.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
      status: 'banned',
    });

    await expect(useCase.execute('token')).rejects.toThrow(
      'auth.error.INVALID_REFRESH_TOKEN',
    );
  });

  it('should generate new tokens successfully, use "user" role if role is undefined, and blacklist old token if exp exists', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@test.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@test.com',
      status: 'active',
      global_role: undefined, // test fallback to 'user'
    });

    jwtTokenService.createToken.mockReturnValueOnce('new-access-token');
    jwtTokenService.createToken.mockReturnValueOnce('new-refresh-token');

    // old token payload
    jwtTokenService.decodeToken.mockReturnValue({ exp: 1700000000 });
    blacklistRepo.insert.mockResolvedValue();

    const result = await useCase.execute('old-token');

    expect(result).toEqual({
      token: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    const expectedNewPayload = {
      userId: 'user1',
      email: 'test@test.com',
      roles: ['user'],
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

  it('should generate new tokens successfully but skip blacklisting if decodeToken returns no exp', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@test.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@test.com',
      status: 'active',
      global_role: 'admin',
    });

    jwtTokenService.createToken.mockReturnValueOnce('new-access-token');
    jwtTokenService.createToken.mockReturnValueOnce('new-refresh-token');

    // old token payload missing exp
    jwtTokenService.decodeToken.mockReturnValue({ someOtherField: true });

    const result = await useCase.execute('old-token');

    expect(result).toEqual({
      token: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    expect(blacklistRepo.insert).not.toHaveBeenCalled();
    const expectedNewPayload = {
      userId: 'user1',
      email: 'test@test.com',
      roles: ['admin'],
    };
    expect(jwtTokenService.createToken).toHaveBeenNthCalledWith(
      1,
      expectedNewPayload,
      'secret',
      '1h',
    );
  });

  it('should handle config service returning empty secrets/expirations safely', async () => {
    blacklistRepo.isBlacklisted.mockResolvedValue(false);
    jwtTokenService.checkToken.mockResolvedValue({
      email: 'test@test.com',
    } as IJwtServicePayload);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@test.com',
      status: 'active',
      global_role: 'admin',
    });

    configService.getJwtSecret.mockReturnValue('');
    configService.getJwtExpirationTime.mockReturnValue('');

    jwtTokenService.createToken.mockReturnValueOnce('new-access-token');
    jwtTokenService.createToken.mockReturnValueOnce('new-refresh-token');

    jwtTokenService.decodeToken.mockReturnValue({ exp: 1700000000 });

    await useCase.execute('old-token');

    const expectedNewPayload = {
      userId: 'user1',
      email: 'test@test.com',
      roles: ['admin'],
    };

    // should fallback to 'secret' and '1h'
    expect(jwtTokenService.createToken).toHaveBeenNthCalledWith(
      1,
      expectedNewPayload,
      'secret',
      '1h',
    );
  });
});
