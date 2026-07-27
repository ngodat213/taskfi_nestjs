import { IJwtService } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { LogoutUseCases } from '@/usecases/auth/logout/logout.usecase';

describe('LogoutUseCases', () => {
  let useCase: LogoutUseCases;
  let tokenBlacklistRepo: jest.Mocked<ITokenBlacklistRepository>;
  let exceptionsService: jest.Mocked<IException>;
  let jwtTokenService: jest.Mocked<IJwtService>;

  beforeEach(() => {
    tokenBlacklistRepo = {
      insert: jest.fn(),
      isBlacklisted: jest.fn(),
    };

    jwtTokenService = {
      checkToken: jest.fn(),
      createToken: jest.fn(),
      decodeToken: jest.fn(),
    };

    exceptionsService = {
      unauthorizedException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'Unauthorized');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new LogoutUseCases(
      tokenBlacklistRepo,
      exceptionsService,
      jwtTokenService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw unauthorized if token is empty', async () => {
    await expect(useCase.execute('')).rejects.toThrow('auth.error.NO_TOKEN');
  });

  it('should blacklist access token and return LOGOUT_SUCCESS message', async () => {
    tokenBlacklistRepo.insert.mockResolvedValue();

    const result = await useCase.execute('valid-token', 1000);

    expect(result).toEqual({
      status: 'success',
      message: 'auth.message.LOGOUT_SUCCESS',
    });
    expect(tokenBlacklistRepo.insert).toHaveBeenCalledWith(
      'valid-token',
      new Date(1000 * 1000),
    );
  });

  it('should blacklist both access token and refresh token if refreshToken provided', async () => {
    tokenBlacklistRepo.insert.mockResolvedValue();
    jwtTokenService.decodeToken.mockReturnValue({ exp: 2000 });

    const result = await useCase.execute(
      'valid-access-token',
      1000,
      'valid-refresh-token',
    );

    expect(result).toEqual({
      status: 'success',
      message: 'auth.message.LOGOUT_SUCCESS',
    });
    expect(tokenBlacklistRepo.insert).toHaveBeenCalledWith(
      'valid-access-token',
      new Date(1000 * 1000),
    );
    expect(tokenBlacklistRepo.insert).toHaveBeenCalledWith(
      'valid-refresh-token',
      new Date(2000 * 1000),
    );
  });

  it('should not blacklist access token if no exp provided', async () => {
    const result = await useCase.execute('valid-token');

    expect(result).toEqual({
      status: 'success',
      message: 'auth.message.LOGOUT_SUCCESS',
    });
    expect(tokenBlacklistRepo.insert).not.toHaveBeenCalled();
  });
});
