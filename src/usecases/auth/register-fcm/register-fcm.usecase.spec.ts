import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { RegisterFcmUseCases } from '@/usecases/auth/register-fcm/register-fcm.usecase';

describe('RegisterFcmUseCases', () => {
  let useCase: RegisterFcmUseCases;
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

    useCase = new RegisterFcmUseCases(userRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw not found if user is not in DB', async () => {
    userRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('user1', 'new-fcm-token')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
  });

  it('should not update if token already exists in fcm_tokens array', async () => {
    const user = new User();
    user.id = 'user1';
    user.fcm_tokens = ['existing-token', 'other-token'];
    userRepo.findById.mockResolvedValue(user);

    await useCase.execute('user1', 'existing-token');

    expect(userRepo.update).not.toHaveBeenCalled();
  });

  it('should update user with new token if it is not in the array', async () => {
    const user = new User();
    user.id = 'user1';
    user.fcm_tokens = ['other-token'];
    userRepo.findById.mockResolvedValue(user);
    userRepo.update.mockResolvedValue(new User());

    await useCase.execute('user1', 'new-fcm-token');

    expect(userRepo.update).toHaveBeenCalledWith('user1', {
      fcm_tokens: ['other-token', 'new-fcm-token'],
    });
  });

  it('should initialize fcm_tokens array if it is undefined or null', async () => {
    const user = new User();
    user.id = 'user1';
    // fcm_tokens is undefined
    userRepo.findById.mockResolvedValue(user);
    userRepo.update.mockResolvedValue(new User());

    await useCase.execute('user1', 'new-fcm-token');

    expect(userRepo.update).toHaveBeenCalledWith('user1', {
      fcm_tokens: ['new-fcm-token'],
    });
  });
});
