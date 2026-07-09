import { ResendSignupOtpUseCases } from '@/usecases/auth/resend-signup-otp/resend-signup-otp.usecase';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';

describe('ResendSignupOtpUseCases', () => {
  let useCase: ResendSignupOtpUseCases;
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

    useCase = new ResendSignupOtpUseCases(userRepo, otpRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw an error if email is empty', async () => {
    await expect(useCase.execute('')).rejects.toThrow();
    await expect(
      useCase.execute(undefined as unknown as string),
    ).rejects.toThrow();
  });

  it('should throw notFoundException if user not found', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
    expect(userRepo.findByEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('should throw badRequestException if user is already verified', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = true;
    userRepo.findByEmail.mockResolvedValue(user);

    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.EMAIL_ALREADY_VERIFIED',
    );
    expect(otpRepo.insert).not.toHaveBeenCalled();
  });

  it('should throw an error if inserting OTP to DB fails', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);
    otpRepo.insert.mockRejectedValue(new Error('DB Insert Error'));

    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'DB Insert Error',
    );
  });

  it('should generate and insert new OTP successfully', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);
    otpRepo.insert.mockResolvedValue();

    const result = await useCase.execute('test@example.com');

    expect(result).toEqual({
      status: 'success',
      message: 'A new OTP has been sent to your email',
    });
    expect(otpRepo.insert).toHaveBeenCalledWith(
      'test@example.com',
      expect.any(String),
      'signup',
    );
  });
});
