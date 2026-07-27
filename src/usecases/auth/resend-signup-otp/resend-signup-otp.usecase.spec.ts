import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ResendSignupOtpUseCases } from '@/usecases/auth/resend-signup-otp/resend-signup-otp.usecase';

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
      tooManyRequestsException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'TooManyRequests');
        }),
      forbiddenException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'Forbidden');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new ResendSignupOtpUseCases(userRepo, otpRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('RO-05: should throw notFoundException if user not found', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.USER_NOT_FOUND',
    );
  });

  it('RO-03: should throw badRequestException if user is already verified', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = true;
    userRepo.findByEmail.mockResolvedValue(user);

    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.EMAIL_ALREADY_VERIFIED',
    );
  });

  it('RO-06: should throw forbiddenException if user is blocked or suspended', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    user.status = 'suspended';
    userRepo.findByEmail.mockResolvedValue(user);

    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.USER_BLOCKED',
    );
  });

  it('RO-02: should throw TOO_MANY_REQUESTS_COOLDOWN if resend attempted at 59s boundary', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);

    // Existing OTP sent 59 seconds ago
    otpRepo.findByEmailAndType.mockResolvedValue({
      email: 'test@example.com',
      otp: '000000',
      type: 'signup',
      lastSentAt: new Date(Date.now() - 59000),
      resendCount: 1,
    });

    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.TOO_MANY_REQUESTS_COOLDOWN',
    );
  });

  it('RO-02b: should succeed if resend attempted at 61s after cooldown', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);

    // Existing OTP sent 61 seconds ago
    otpRepo.findByEmailAndType.mockResolvedValue({
      email: 'test@example.com',
      otp: '000000',
      type: 'signup',
      lastSentAt: new Date(Date.now() - 61000),
      resendCount: 1,
    });

    const result = await useCase.execute('test@example.com');
    expect(result.status).toBe('success');
    expect(otpRepo.insert).toHaveBeenCalledWith(
      'test@example.com',
      expect.any(String),
      'signup',
      2,
    );
  });

  it('RO-04: should allow 5th resend within daily quota', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);

    otpRepo.findByEmailAndType.mockResolvedValue({
      email: 'test@example.com',
      otp: '000000',
      type: 'signup',
      lastSentAt: new Date(Date.now() - 70000),
      resendCount: 4,
    });

    const result = await useCase.execute('test@example.com');
    expect(result.status).toBe('success');
    expect(otpRepo.insert).toHaveBeenCalledWith(
      'test@example.com',
      expect.any(String),
      'signup',
      5,
    );
  });

  it('RO-04b: should throw DAILY_OTP_QUOTA_EXCEEDED when attempting 6th resend', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);

    otpRepo.findByEmailAndType.mockResolvedValue({
      email: 'test@example.com',
      otp: '000000',
      type: 'signup',
      lastSentAt: new Date(Date.now() - 70000),
      resendCount: 5,
    });

    await expect(useCase.execute('test@example.com')).rejects.toThrow(
      'auth.error.DAILY_OTP_QUOTA_EXCEEDED',
    );
  });

  it('RO-01: should generate and insert new OTP successfully for new request', async () => {
    const user = new User();
    user.email = 'test@example.com';
    user.is_email_verified = false;
    userRepo.findByEmail.mockResolvedValue(user);
    otpRepo.findByEmailAndType.mockResolvedValue(null);
    otpRepo.insert.mockResolvedValue();

    const result = await useCase.execute('test@example.com');

    expect(result).toEqual({
      status: 'success',
      message: 'auth.message.NEW_OTP_SENT',
    });
    expect(otpRepo.insert).toHaveBeenCalledWith(
      'test@example.com',
      expect.any(String),
      'signup',
      1,
    );
  });
});
