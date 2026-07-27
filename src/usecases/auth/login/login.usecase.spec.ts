import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';
import { LoginUseCases } from '@/usecases/auth/login/login.usecase';

describe('LoginUseCases', () => {
  let loginUseCases: LoginUseCases;
  let userRepositoryMock: jest.Mocked<IUserRepository>;
  let bcryptServiceMock: jest.Mocked<IBcryptService>;
  let jwtTokenServiceMock: jest.Mocked<IJwtService>;
  let configServiceMock: jest.Mocked<IEnvironmentConfigService>;
  let exceptionsServiceMock: jest.Mocked<IException>;
  let workspaceMemberRepoMock: jest.Mocked<WorkspaceMemberRepository>;
  let projectMemberRepoMock: jest.Mocked<ProjectMemberRepository>;
  let roleRepoMock: jest.Mocked<RoleRepository>;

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

    bcryptServiceMock = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    jwtTokenServiceMock = {
      checkToken: jest.fn(),
      createToken: jest.fn(),
      decodeToken: jest.fn(),
    };

    configServiceMock = {
      getJwtSecret: jest.fn().mockReturnValue('secret'),
      getJwtExpirationTime: jest.fn().mockReturnValue('1h'),
      getJwtRefreshSecret: jest.fn().mockReturnValue('refresh_secret'),
      getJwtRefreshExpirationTime: jest.fn().mockReturnValue('7d'),
    } as unknown as jest.Mocked<IEnvironmentConfigService>;

    exceptionsServiceMock = {
      unauthorizedException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'UnauthorizedException');
        }),
      forbiddenException: jest
        .fn()
        .mockImplementation((data?: { message?: string }) => {
          throw new Error(data?.message ?? 'ForbiddenException');
        }),
    } as unknown as jest.Mocked<IException>;

    workspaceMemberRepoMock = {
      findByUser: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<WorkspaceMemberRepository>;

    projectMemberRepoMock = {
      findByUser: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<ProjectMemberRepository>;

    roleRepoMock = {
      findById: jest.fn().mockResolvedValue(null),
    } as unknown as jest.Mocked<RoleRepository>;

    loginUseCases = new LoginUseCases(
      userRepositoryMock,
      bcryptServiceMock,
      jwtTokenServiceMock,
      configServiceMock,
      exceptionsServiceMock,
      workspaceMemberRepoMock,
      projectMemberRepoMock,
      roleRepoMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(loginUseCases).toBeDefined();
  });

  describe('execute', () => {
    it('should throw UnauthorizedException if user not found by email', async () => {
      userRepositoryMock.findByEmail.mockResolvedValue(null);

      await expect(
        loginUseCases.execute('test@test.com', 'password'),
      ).rejects.toThrow('auth.error.INVALID_CREDENTIALS');
      expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(
        'test@test.com',
      );
      expect(exceptionsServiceMock.unauthorizedException).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if email is empty or missing', async () => {
      await expect(loginUseCases.execute('', 'password')).rejects.toThrow(
        'auth.error.INVALID_CREDENTIALS',
      );
      expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith('');
    });

    it('should throw UnauthorizedException if user has no password_hash', async () => {
      const user = new User();
      user.email = 'test@test.com';
      userRepositoryMock.findByEmail.mockResolvedValue(user);

      await expect(
        loginUseCases.execute('test@test.com', 'password'),
      ).rejects.toThrow('auth.error.INVALID_CREDENTIALS');
      expect(exceptionsServiceMock.unauthorizedException).toHaveBeenCalled();
      expect(bcryptServiceMock.compare).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if email is not verified', async () => {
      const user = new User();
      user.email = 'test@test.com';
      user.password_hash = 'hash123';
      user.is_email_verified = false;
      userRepositoryMock.findByEmail.mockResolvedValue(user);

      await expect(
        loginUseCases.execute('test@test.com', 'password'),
      ).rejects.toThrow('auth.error.EMAIL_NOT_VERIFIED');
      expect(exceptionsServiceMock.unauthorizedException).toHaveBeenCalled();
    });

    it('should throw forbiddenException if user status is suspended, banned or blocked', async () => {
      const user = new User();
      user.email = 'test@test.com';
      user.password_hash = 'hash123';
      user.is_email_verified = true;
      user.status = 'suspended';
      userRepositoryMock.findByEmail.mockResolvedValue(user);

      await expect(
        loginUseCases.execute('test@test.com', 'password'),
      ).rejects.toThrow('auth.error.USER_BLOCKED');
      expect(exceptionsServiceMock.forbiddenException).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      const user = new User();
      user.email = 'test@test.com';
      user.password_hash = 'hash123';
      user.is_email_verified = true;
      userRepositoryMock.findByEmail.mockResolvedValue(user);
      bcryptServiceMock.compare.mockResolvedValue(false);

      await expect(
        loginUseCases.execute('test@test.com', 'wrong_pass'),
      ).rejects.toThrow('auth.error.INVALID_CREDENTIALS');
      expect(bcryptServiceMock.compare).toHaveBeenCalledWith(
        'wrong_pass',
        'hash123',
      );
      expect(exceptionsServiceMock.unauthorizedException).toHaveBeenCalled();
    });

    it('should throw an error if jwt service fails to create token', async () => {
      const user = new User();
      user.id = 'user123';
      user.email = 'test@test.com';
      user.password_hash = 'hash123';
      user.global_role = 'admin';
      user.is_email_verified = true;

      userRepositoryMock.findByEmail.mockResolvedValue(user);
      bcryptServiceMock.compare.mockResolvedValue(true);
      jwtTokenServiceMock.createToken.mockImplementation(() => {
        throw new Error('JWT Sign Failed');
      });

      await expect(
        loginUseCases.execute('test@test.com', 'password'),
      ).rejects.toThrow('JWT Sign Failed');
    });

    it('should return token and update last_login_at if credentials are correct', async () => {
      const user = new User();
      user.id = 'user123';
      user.email = 'test@test.com';
      user.password_hash = 'hash123';
      user.global_role = 'admin';
      user.is_email_verified = true;

      userRepositoryMock.findByEmail.mockResolvedValue(user);
      bcryptServiceMock.compare.mockResolvedValue(true);
      jwtTokenServiceMock.createToken.mockReturnValueOnce('valid_jwt_token');
      jwtTokenServiceMock.createToken.mockReturnValueOnce(
        'valid_refresh_token',
      );

      const result = await loginUseCases.execute('test@test.com', 'password');

      expect(result).toEqual({
        token: 'valid_jwt_token',
        refreshToken: 'valid_refresh_token',
      });
      expect(userRepositoryMock.update).toHaveBeenCalledWith(
        'user123',
        expect.anything(),
      );

      const expectedPayload = {
        userId: 'user123',
        email: 'test@test.com',
        roles: ['admin'],
        wp: {},
        pp: {},
      };
      expect(jwtTokenServiceMock.createToken).toHaveBeenCalledWith(
        expectedPayload,
        'secret',
        '1h',
      );
      expect(jwtTokenServiceMock.createToken).toHaveBeenCalledWith(
        expectedPayload,
        'refresh_secret',
        '7d',
      );
    });
  });
});
