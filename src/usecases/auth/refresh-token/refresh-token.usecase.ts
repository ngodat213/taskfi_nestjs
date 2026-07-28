import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService, IJwtServicePayload } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class RefreshTokenUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenBlacklistRepository: ITokenBlacklistRepository,
    private readonly jwtTokenService: IJwtService,
    private readonly configService: IEnvironmentConfigService,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    refreshToken: string,
  ): Promise<{ token: string; refreshToken: string }> {
    if (
      refreshToken === null ||
      refreshToken === undefined ||
      refreshToken === ''
    ) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.REFRESH_TOKEN_MISSING',
        error: 'REFRESH_TOKEN_MISSING',
      });
    }

    const isBlacklisted =
      await this.tokenBlacklistRepository.isBlacklisted(refreshToken);
    if (isBlacklisted) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.TOKEN_REUSE_DETECTED',
        error: 'TOKEN_REUSE_DETECTED',
      });
    }

    const refreshSecret = this.configService.getJwtRefreshSecret();
    let payload: IJwtServicePayload;

    try {
      payload = await this.jwtTokenService.checkToken(
        refreshToken,
        refreshSecret,
      );
    } catch {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_REFRESH_TOKEN',
        error: 'INVALID_REFRESH_TOKEN',
      });
    }

    const user = await this.userRepository.findByEmail(payload.email);
    if (user === null || user === undefined) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.USER_NOT_FOUND',
        error: 'USER_NOT_FOUND',
      });
    }

    const decoded = (await this.jwtTokenService.decodeToken(refreshToken)) as {
      exp?: number;
    };
    if (
      decoded !== null &&
      decoded !== undefined &&
      typeof decoded.exp === 'number'
    ) {
      await this.tokenBlacklistRepository.insert(
        refreshToken,
        new Date(decoded.exp * 1000),
      );
    }

    if (
      user.status === 'suspended' ||
      user.status === 'blocked' ||
      user.status === 'banned'
    ) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.ACCOUNT_SUSPENDED',
        error: 'ACCOUNT_SUSPENDED',
      });
    }

    const newPayload = {
      userId: user.id ?? '',
      email: user.email,
      roles:
        user.global_role !== undefined &&
        user.global_role !== null &&
        user.global_role.trim() !== ''
          ? [user.global_role]
          : ['user'],
      wp: {},
      pp: {},
    };

    const secret = this.configService.getJwtSecret();
    const expiresIn = this.configService.getJwtExpirationTime();
    const token = this.jwtTokenService.createToken(
      newPayload,
      secret,
      expiresIn,
    );

    const newRefreshExpiresIn =
      this.configService.getJwtRefreshExpirationTime();
    const newRefreshToken = this.jwtTokenService.createToken(
      newPayload,
      refreshSecret,
      newRefreshExpiresIn,
    );

    return { token, refreshToken: newRefreshToken };
  }
}
