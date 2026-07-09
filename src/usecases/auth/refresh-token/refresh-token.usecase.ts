import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IJwtService } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';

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
    if (!refreshToken) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.REFRESH_TOKEN_MISSING',
      });
    }

    // Check if the refresh token is blacklisted (if we implement logout for refresh tokens too)
    const isBlacklisted =
      await this.tokenBlacklistRepository.isBlacklisted(refreshToken);
    if (isBlacklisted) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.REFRESH_TOKEN_REVOKED',
      });
    }

    try {
      const refreshSecret = this.configService.getJwtRefreshSecret();
      const payload = await this.jwtTokenService.checkToken(
        refreshToken,
        refreshSecret,
      );

      const user = await this.userRepository.findByEmail(payload.email);
      if (!user || user.status !== 'active') {
        throw new Error('auth.error.USER_NOT_FOUND_OR_INACTIVE');
      }

      const newPayload = {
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
      const token = this.jwtTokenService.createToken(
        newPayload,
        secret,
        expiresIn,
      );

      // Optionally, issue a new refresh token (refresh token rotation)
      const refreshExpiresIn =
        this.configService.getJwtRefreshExpirationTime() || '7d';
      const newRefreshToken = this.jwtTokenService.createToken(
        newPayload,
        refreshSecret,
        refreshExpiresIn,
      );

      // If we do rotation, we should blacklist the old one
      const decoded = this.jwtTokenService.decodeToken(refreshToken) as {
        exp?: number;
      };
      if (
        decoded !== null &&
        decoded !== undefined &&
        decoded.exp !== undefined &&
        decoded.exp !== null
      ) {
        await this.tokenBlacklistRepository.insert(
          refreshToken,
          new Date(decoded.exp * 1000),
        );
      }

      return { token, refreshToken: newRefreshToken };
    } catch {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_REFRESH_TOKEN',
      });
    }
  }
}
