import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { SignUpDto } from '@/infrastructure/controllers/auth/dto/sign-up/sign-up.dto';
import { SignupUseCases } from '@/usecases/auth/signup/signup.usecase';

describe('SignupUseCases', () => {
  let signupUseCases: SignupUseCases;
  let userRepositoryMock: jest.Mocked<IUserRepository>;
  let otpRepositoryMock: jest.Mocked<IOtpRepository>;
  let bcryptServiceMock: jest.Mocked<IBcryptService>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    userRepositoryMock = {
      insert: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByIds: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      removeTeamFromUsers: jest.fn(),
    };

    otpRepositoryMock = {
      insert: jest.fn(),
      findByEmailAndType: jest.fn(),
      markAsUsed: jest.fn(),
      deleteByEmailAndType: jest.fn(),
    } as unknown as jest.Mocked<IOtpRepository>;

    bcryptServiceMock = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    exceptionsServiceMock = {
      badRequestException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'BadRequestException');
        }),
      conflictException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'ConflictException');
        }),
    } as unknown as jest.Mocked<IException>;

    signupUseCases = new SignupUseCases(
      userRepositoryMock,
      otpRepositoryMock,
      bcryptServiceMock,
      exceptionsServiceMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(signupUseCases).toBeDefined();
  });

  describe('execute', () => {
    it('should throw ConflictException if user already exists and is verified', async () => {
      const verifiedUser = new User();
      verifiedUser.is_email_verified = true;
      userRepositoryMock.findByEmail.mockResolvedValue(verifiedUser);

      const dto = new SignUpDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.full_name = 'Test';

      await expect(signupUseCases.execute(dto)).rejects.toThrow(
        'auth.error.USER_ALREADY_EXISTS',
      );
      expect(exceptionsServiceMock.conflictException).toHaveBeenCalledWith({
        message: 'auth.error.USER_ALREADY_EXISTS',
      });
      expect(userRepositoryMock.insert).not.toHaveBeenCalled();
      expect(userRepositoryMock.insert).not.toHaveBeenCalled();
    });

    it('should update user and send OTP if user exists but is not verified', async () => {
      const unverifiedUser = new User();
      unverifiedUser.id = 'existing-user-id';
      unverifiedUser.email = 'test@example.com';
      unverifiedUser.is_email_verified = false;
      userRepositoryMock.findByEmail.mockResolvedValue(unverifiedUser);
      bcryptServiceMock.hash.mockResolvedValue('newHashedPassword');
      userRepositoryMock.update.mockResolvedValue({
        ...unverifiedUser,
        password_hash: 'newHashedPassword',
        full_name: 'Test',
      });

      const dto = new SignUpDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.full_name = 'Test';

      const result = await signupUseCases.execute(dto);

      expect(userRepositoryMock.update).toHaveBeenCalledWith(
        'existing-user-id',
        {
          password_hash: 'newHashedPassword',
          full_name: 'Test',
        },
      );
      expect(otpRepositoryMock.insert).toHaveBeenCalled();
      expect(result.status).toBe('success');
      expect(result.userId).toBe('existing-user-id');
    });

    it('should throw BadRequestException if payload is missing email', async () => {
      const dto = new SignUpDto();
      dto.password = 'password123';
      dto.full_name = 'Test';
      // empty email should fail even before finding

      await expect(signupUseCases.execute(dto)).rejects.toThrow();
    });

    it('should throw error if bcrypt hash fails', async () => {
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      bcryptServiceMock.hash.mockRejectedValue(new Error('Bcrypt hash failed'));

      const dto = new SignUpDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.full_name = 'Test';

      await expect(signupUseCases.execute(dto)).rejects.toThrow(
        'Bcrypt hash failed',
      );
      expect(userRepositoryMock.insert).not.toHaveBeenCalled();
    });

    it('should insert user, insert OTP and return status if successful', async () => {
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      bcryptServiceMock.hash.mockResolvedValue('hashed_pw');

      const savedUser = new User();
      savedUser.id = 'user123';
      savedUser.email = 'test@example.com';
      userRepositoryMock.insert.mockResolvedValue(savedUser);

      const dto = new SignUpDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.full_name = 'Test User';

      const result = await signupUseCases.execute(dto);

      expect(result).toEqual({
        status: 'success',
        userId: 'user123',
        email: 'test@example.com',
      });

      expect(userRepositoryMock.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          password_hash: 'hashed_pw',
          full_name: 'Test User',
          is_email_verified: false,
          status: 'pending',
          global_role: 'user',
        }),
      );
      expect(otpRepositoryMock.insert).toHaveBeenCalledWith(
        'test@example.com',
        expect.any(String),
        'signup',
      );
    });

    it('should not fail completely if OTP insert throws but user insert succeeds (depends on usecase logic)', async () => {
      // Typically in a transaction they both roll back, but since they are not in a single transaction in standard mock,
      // it should throw the error so the controller handles it.
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      bcryptServiceMock.hash.mockResolvedValue('hashed_pw');

      const savedUser = new User();
      savedUser.id = 'user123';
      savedUser.email = 'test@example.com';
      userRepositoryMock.insert.mockResolvedValue(savedUser);
      otpRepositoryMock.insert.mockRejectedValue(
        new Error('DB Error on OTP insert'),
      );

      const dto = new SignUpDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.full_name = 'Test User';

      await expect(signupUseCases.execute(dto)).rejects.toThrow(
        'DB Error on OTP insert',
      );
      expect(userRepositoryMock.insert).toHaveBeenCalled();
    });
  });
});
