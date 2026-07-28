import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class LoginUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly bcryptService: IBcryptService,
    private readonly jwtTokenService: IJwtService,
    private readonly configService: IEnvironmentConfigService,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    email: string,
    pass: string,
  ): Promise<{ token: string; refreshToken: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (
      user === null ||
      user === undefined ||
      user.password_hash === null ||
      user.password_hash === undefined ||
      user.password_hash === ''
    ) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_CREDENTIALS',
        error: 'INVALID_CREDENTIALS',
      });
    }

    if (user.is_email_verified !== true) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.EMAIL_NOT_VERIFIED',
        error: 'EMAIL_NOT_VERIFIED',
      });
    }

    if (
      user.status === 'suspended' ||
      user.status === 'blocked' ||
      user.status === 'banned'
    ) {
      this.exceptionsService.forbiddenException({
        message: 'auth.error.USER_BLOCKED',
        error: 'USER_BLOCKED',
      });
    }

    const match = await this.bcryptService.compare(pass, user.password_hash);

    if (!match) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_CREDENTIALS',
        error: 'INVALID_CREDENTIALS',
      });
    }

    const roles =
      typeof user.global_role === 'string' && user.global_role.length > 0
        ? [user.global_role]
        : [];

    const payload = {
      userId: user.id ?? '',
      email: user.email,
      roles,
      wp: {},
      pp: {},
    };

    const secret = this.configService.getJwtSecret();
    const expiresIn = this.configService.getJwtExpirationTime();
    const token = this.jwtTokenService.createToken(payload, secret, expiresIn);

    const refreshSecret = this.configService.getJwtRefreshSecret();
    const refreshExpiresIn = this.configService.getJwtRefreshExpirationTime();
    const refreshToken = this.jwtTokenService.createToken(
      payload,
      refreshSecret,
      refreshExpiresIn,
    );

    await this.userRepository.update(user.id ?? '', {
      last_login_at: new Date(),
    });

    return { token, refreshToken };
  }
}
