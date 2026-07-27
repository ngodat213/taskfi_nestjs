import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ResetPasswordUseCases } from '@/usecases/auth/reset-password/reset-password.usecase';

describe('ResetPasswordUseCases', () => {
  let useCase: ResetPasswordUseCases;
  let userRepo: jest.Mocked<IUserRepository>;
  let otpRepo: jest.Mocked<IOtpRepository>;
  let exceptionsService: jest.Mocked<IException>;
  let bcryptService: jest.Mocked<IBcryptService>;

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

    bcryptService = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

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

    useCase = new ResetPasswordUseCases(
      userRepo,
      otpRepo,
      exceptionsService,
      bcryptService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw badRequestException if user is not found', async () => {
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('auth.error.USER_NOT_FOUND');
  });

  it('should throw badRequestException if OTP is expired', async () => {
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
      status: 'active',
    });
    otpRepo.verifyAndRemove.mockResolvedValue('EXPIRED_OTP');

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('auth.error.EXPIRED_OTP');
  });

  it('should throw badRequestException if OTP is invalid', async () => {
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
      status: 'active',
    });
    otpRepo.verifyAndRemove.mockResolvedValue('INVALID_OTP');

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('auth.error.INVALID_OTP');
  });

  it('should reset password successfully', async () => {
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
      status: 'active',
    });
    otpRepo.verifyAndRemove.mockResolvedValue('VALID');
    bcryptService.hash.mockResolvedValue('hashed_pass');
    userRepo.update.mockResolvedValue(null);

    const result = await useCase.execute(
      'test@example.com',
      '123456',
      'newpass',
    );

    expect(result).toEqual({
      status: 'success',
      message: 'auth.message.PASSWORD_RESET_SUCCESS',
    });
    expect(bcryptService.hash).toHaveBeenCalledWith('newpass');
    expect(userRepo.update).toHaveBeenCalledWith(
      'user1',
      expect.objectContaining({
        password_hash: 'hashed_pass',
      }),
    );
  });
});
