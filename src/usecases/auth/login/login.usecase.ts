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

    const isPasswordMatch = await this.bcryptService.compare(
      pass,
      user.password_hash,
    );
    if (!isPasswordMatch) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_CREDENTIALS',
        error: 'INVALID_CREDENTIALS',
      });
    }

    await this.userRepository.update(user.id as string, {
      last_login_at: new Date(),
    });

    const payload = {
      userId: user.id as string,
      email: user.email,
      roles: [
        user.global_role !== undefined &&
        user.global_role !== null &&
        user.global_role !== ''
          ? user.global_role
          : 'user',
      ],
    };

    const secret = this.configService.getJwtSecret() || 'secret';
    const expiresIn = this.configService.getJwtExpirationTime() || '1h';

    const token = this.jwtTokenService.createToken(payload, secret, expiresIn);

    const refreshSecret =
      this.configService.getJwtRefreshSecret() || 'refresh_secret';
    const refreshExpiresIn =
      this.configService.getJwtRefreshExpirationTime() || '7d';
    const refreshToken = this.jwtTokenService.createToken(
      payload,
      refreshSecret,
      refreshExpiresIn,
    );

    return { token, refreshToken };
  }
}
