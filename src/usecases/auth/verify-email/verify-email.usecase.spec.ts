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
      forbiddenException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'Forbidden');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new VerifyEmailUseCases(userRepo, otpRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw badRequestException if user is not found', async () => {
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
  });

  it('should throw badRequestException if user is already verified', async () => {
    const verifiedUser = new User();
    verifiedUser.email = 'test@example.com';
    verifiedUser.is_email_verified = true;
    userRepo.findByEmail.mockResolvedValue(verifiedUser);

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.EMAIL_ALREADY_VERIFIED',
    );
  });

  it('should throw forbiddenException if user is blocked or banned', async () => {
    const blockedUser = new User();
    blockedUser.email = 'test@example.com';
    blockedUser.is_email_verified = false;
    blockedUser.status = 'blocked';
    userRepo.findByEmail.mockResolvedValue(blockedUser);

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.USER_BLOCKED',
    );
  });

  it('should throw badRequestException if OTP is expired', async () => {
    const unverifiedUser = new User();
    unverifiedUser.email = 'test@example.com';
    unverifiedUser.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(unverifiedUser);
    otpRepo.verifyAndRemove.mockResolvedValue('EXPIRED_OTP');

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.EXPIRED_OTP',
    );
  });

  it('should throw badRequestException if OTP is invalid', async () => {
    const unverifiedUser = new User();
    unverifiedUser.email = 'test@example.com';
    unverifiedUser.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(unverifiedUser);
    otpRepo.verifyAndRemove.mockResolvedValue('INVALID_OTP');

    await expect(useCase.execute('test@example.com', '123456')).rejects.toThrow(
      'auth.error.INVALID_OTP',
    );
  });

  it('should verify email successfully', async () => {
    const user = new User();
    user.id = 'user1';
    user.is_email_verified = false;
    user.email = 'test@example.com';
    userRepo.findByEmail.mockResolvedValue(user);
    otpRepo.verifyAndRemove.mockResolvedValue('VALID');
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
