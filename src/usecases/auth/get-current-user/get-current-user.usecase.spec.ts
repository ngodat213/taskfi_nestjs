import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { GetCurrentUserUseCases } from '@/usecases/auth/get-current-user/get-current-user.usecase';

describe('GetCurrentUserUseCases', () => {
  let useCase: GetCurrentUserUseCases;
  let userRepo: jest.Mocked<IUserRepository>;
  let exceptionsService: jest.Mocked<IException>;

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

    useCase = new GetCurrentUserUseCases(userRepo, exceptionsService);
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

  it('should return user without password_hash', async () => {
    const user = new User();
    user.id = 'user1';
    user.email = 'test@example.com';
    user.password_hash = 'secret';
    userRepo.findById.mockResolvedValue(user);

    const result = await useCase.execute('user1');

    const expectedUser = new User();
    expectedUser.id = 'user1';
    expectedUser.email = 'test@example.com';

    expect(result).toEqual(expectedUser);
    expect(result).not.toHaveProperty('password_hash');
  });
});
