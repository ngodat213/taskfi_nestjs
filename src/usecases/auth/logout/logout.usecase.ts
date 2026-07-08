import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class LogoutUseCases {
  constructor(
    private readonly tokenBlacklistRepository: ITokenBlacklistRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(token: string, exp?: number): Promise<{ status: string }> {
    if (!token) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.NO_TOKEN',
      });
    }

    if (exp !== undefined && exp !== null) {
      const expiresAt = new Date(exp * 1000);
      await this.tokenBlacklistRepository.insert(token, expiresAt);
    }

    return { status: 'success' };
  }
}
