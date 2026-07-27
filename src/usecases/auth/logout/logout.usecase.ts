import { IJwtService } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';

export class LogoutUseCases {
  constructor(
    private readonly tokenBlacklistRepository: ITokenBlacklistRepository,
    private readonly exceptionsService: IException,
    private readonly jwtTokenService?: IJwtService,
  ) {}

  async execute(
    token: string,
    exp?: number,
    refreshToken?: string,
  ): Promise<{ status: string; message: string }> {
    if (!token) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.NO_TOKEN',
      });
    }

    if (typeof exp === 'number') {
      const expiresAt = new Date(exp * 1000);
      await this.tokenBlacklistRepository.insert(token, expiresAt);
    }

    if (
      typeof refreshToken === 'string' &&
      refreshToken.trim() !== '' &&
      this.jwtTokenService
    ) {
      const decoded = this.jwtTokenService.decodeToken(refreshToken) as {
        exp?: number;
      };
      if (typeof decoded?.exp === 'number') {
        await this.tokenBlacklistRepository.insert(
          refreshToken,
          new Date(decoded.exp * 1000),
        );
      }
    }

    return {
      status: 'success',
      message: 'auth.message.LOGOUT_SUCCESS',
    };
  }
}
