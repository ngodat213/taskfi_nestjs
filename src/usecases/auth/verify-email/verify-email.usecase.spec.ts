import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { VerifyEmailUseCases } from '@/usecases/auth/verify-email/verify-email.usecase';

describe('VerifyEmailUseCases', () => {
  let useCase: VerifyEmailUseCases;
  let userRepo: jest.Mocked<IUserRepository>;
  let otpRepo: jest.Mocked<IOtpRepository>;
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

    otpRepo = {
      insert: jest.fn(),
      findByEmailAndType: jest.fn(),
      markAsUsed: jest.fn(),
      deleteByEmailAndType: jest.fn(),
      verifyAndRemove: jest.fn(),
    } as unknown as jest.Mocked<IOtpRepository>;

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

    useCase = new VerifyEmailUseCases(userRepo, otpRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw if DB query fails when inputs are empty (or test actual logic)', async () => {
    otpRepo.verifyAndRemove.mockRejectedValue(new Error('Invalid arguments'));
    await expect(useCase.execute('', '123456')).rejects.toThrow();
  });

  it('should throw badRequestException if OTP is invalid or expired', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(false);

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.INVALID_OTP',
    );
    expect(otpRepo.verifyAndRemove).toHaveBeenCalledWith(
      'test@example.com',
      '123456',
      'signup',
    );
    expect(userRepo.findByEmail).not.toHaveBeenCalled();
  });

  it('should throw notFoundException if OTP is valid but user is not found', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
    expect(userRepo.findByEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('should return success even if user is already verified (graceful handling)', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = true;
    userRepo.findByEmail.mockResolvedValue(user);

    const result = await useCase.execute('test@example.com', '123456');
    expect(result.status).toBe('success');
  });

  it('should throw an error if user update fails', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    const user = new User();
    user.id = 'user1';
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);
    userRepo.update.mockRejectedValue(new Error('DB Update Error'));

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'DB Update Error',
    );
  });

  it('should verify email successfully', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);

    const user = new User();
    user.id = 'user1';
    user.is_email_verified = false;
    user.email = 'test@example.com';
    userRepo.findByEmail.mockResolvedValue(user);

    // update could return the user or void
    userRepo.update.mockResolvedValue(null);

    const result = await useCase.execute('test@example.com', '123456');

    expect(result).toEqual({
      status: 'success',
      message: 'auth.message.EMAIL_VERIFIED_SUCCESS',
    });
    expect(userRepo.update).toHaveBeenCalledWith(
      'user1',
      expect.objectContaining({
        is_email_verified: true,
        status: 'active',
      }),
    );
    expect(otpRepo.verifyAndRemove).toHaveBeenCalledWith(
      'test@example.com',
      '123456',
      'signup',
    );
  });
});
