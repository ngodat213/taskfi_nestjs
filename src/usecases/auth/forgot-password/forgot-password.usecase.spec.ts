import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ForgotPasswordUseCases } from '@/usecases/auth/forgot-password/forgot-password.usecase';

describe('ForgotPasswordUseCases', () => {
  let useCase: ForgotPasswordUseCases;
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
    } as unknown as jest.Mocked<IOtpRepository>;

    exceptionsService = {
      tooManyRequestsException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'TooManyRequests');
        }),
    } as unknown as jest.Mocked<IException>;

    useCase = new ForgotPasswordUseCases(userRepo, otpRepo, exceptionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('FP-01: should generate OTP and return success if user is found and valid', async () => {
    const validUser = new User();
    validUser.email = 'user@example.com';
    userRepo.findByEmail.mockResolvedValue(validUser);
    otpRepo.findByEmailAndType.mockResolvedValue(null);
    otpRepo.insert.mockResolvedValue();

    const result = await useCase.execute('user@example.com');

    expect(result.status).toBe('success');
    expect(otpRepo.insert).toHaveBeenCalledWith(
      'user@example.com',
      expect.any(String),
      'forgot_password',
    );
  });

  it('FP-02: should throw TOO_MANY_REQUESTS_COOLDOWN if forgot password requested within 60s cooldown', async () => {
    const validUser = new User();
    validUser.email = 'user@example.com';
    userRepo.findByEmail.mockResolvedValue(validUser);
    otpRepo.findByEmailAndType.mockResolvedValue({
      email: 'user@example.com',
      otp: '000000',
      type: 'forgot_password',
      lastSentAt: new Date(Date.now() - 30000), // 30s ago
    });

    await expect(useCase.execute('user@example.com')).rejects.toThrow(
      'auth.error.TOO_MANY_REQUESTS_COOLDOWN',
    );
  });

  it('should return success even if user not found (security best practice against enumeration)', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    const result = await useCase.execute('notfound@example.com');
    expect(result.status).toBe('success');
    expect(userRepo.findByEmail).toHaveBeenCalledWith('notfound@example.com');
    expect(otpRepo.insert).not.toHaveBeenCalled();
  });
});
