import { LogoutUseCases } from '@/usecases/auth/logout/logout.usecase';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

describe('LogoutUseCases', () => {
  let useCase: LogoutUseCases;
  let tokenBlacklistRepo: jest.Mocked<ITokenBlacklistRepository>;
  let exceptionsService: jest.Mocked<IException>;

  beforeEach(() => {
    tokenBlacklistRepo = {
      insert: jest.fn(),
      isBlacklisted: jest.fn(),
    };

    exceptionsService = {
      unauthorizedException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'Unauthorized');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new LogoutUseCases(tokenBlacklistRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw unauthorized if token is empty', async () => {
    await expect(useCase.execute('')).rejects.toThrow('auth.error.NO_TOKEN');
  });

  it('should blacklist token with provided expiration date', async () => {
    tokenBlacklistRepo.insert.mockResolvedValue();

    const result = await useCase.execute('valid-token', 1000);

    expect(result).toEqual({ status: 'success' });
    expect(tokenBlacklistRepo.insert).toHaveBeenCalledWith(
      'valid-token',
      new Date(1000 * 1000),
    );
  });

  it('should not blacklist token if no exp provided', async () => {
    const result = await useCase.execute('valid-token');

    expect(result).toEqual({ status: 'success' });
    expect(tokenBlacklistRepo.insert).not.toHaveBeenCalled();
  });
});
