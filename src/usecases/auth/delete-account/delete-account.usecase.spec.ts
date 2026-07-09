import { DeleteAccountUseCases } from '@/usecases/auth/delete-account/delete-account.usecase';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { User } from '@/domain/model/user';

describe('DeleteAccountUseCases', () => {
  let useCase: DeleteAccountUseCases;
  let userRepo: jest.Mocked<IUserRepository>;
  let exceptionsService: jest.Mocked<IException>;
  let tokenBlacklistRepo: jest.Mocked<ITokenBlacklistRepository>;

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
      notFoundException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'NotFound');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new DeleteAccountUseCases(
      userRepo,
      exceptionsService,
      tokenBlacklistRepo,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw not found if user is not in DB', async () => {
    userRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('user1')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
  });

  it('should delete user if found', async () => {
    const user = new User();
    user.id = 'user1';
    user.email = 'test@example.com';
    userRepo.findById.mockResolvedValue(user);
    userRepo.deleteById.mockResolvedValue(true);
    tokenBlacklistRepo.insert.mockResolvedValue();

    const result = await useCase.execute('user1');

    expect(result).toEqual({ status: 'success' });
    expect(userRepo.deleteById).toHaveBeenCalledWith('user1');
  });
});
