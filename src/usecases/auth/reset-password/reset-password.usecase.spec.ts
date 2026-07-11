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

  it('should throw an error if missing inputs (email, otp, newPassword)', async () => {
    await expect(useCase.execute('', '123456', 'newpass')).rejects.toThrow();
    await expect(
      useCase.execute('test@example.com', '', 'newpass'),
    ).rejects.toThrow();
    await expect(
      useCase.execute('test@example.com', '123456', ''),
    ).rejects.toThrow();
  });

  it('should throw badRequestException if OTP is invalid or expired', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(false);

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('auth.error.INVALID_OTP');

    expect(otpRepo.verifyAndRemove).toHaveBeenCalledWith(
      'test@example.com',
      '123456',
      'forgot_password',
    );
  });

  it('should throw notFoundException if OTP is valid but user is not found', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    userRepo.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('auth.error.USER_NOT_FOUND');
  });

  it('should throw an error if bcrypt hash fails', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
    });
    bcryptService.hash.mockRejectedValue(new Error('Bcrypt Error'));

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('Bcrypt Error');

    expect(userRepo.update).not.toHaveBeenCalled();
  });

  it('should throw an error if updating user in database fails', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
    });
    bcryptService.hash.mockResolvedValue('hashed_pass');
    userRepo.update.mockRejectedValue(new Error('DB Update Error'));

    await expect(
      useCase.execute('test@example.com', '123456', 'newpass'),
    ).rejects.toThrow('DB Update Error');
  });

  it('should reset password successfully', async () => {
    otpRepo.verifyAndRemove.mockResolvedValue(true);
    userRepo.findByEmail.mockResolvedValue({
      id: 'user1',
      email: 'test@example.com',
    });
    bcryptService.hash.mockResolvedValue('hashed_pass');

    // update could resolve with the updated user or void depending on implementation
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
    expect(otpRepo.verifyAndRemove).toHaveBeenCalledWith(
      'test@example.com',
      '123456',
      'forgot_password',
    );
  });
});
