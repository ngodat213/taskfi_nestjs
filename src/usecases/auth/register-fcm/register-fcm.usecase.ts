import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class RegisterFcmUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(userId: string, token: string): Promise<{ status: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    const tokens = user?.fcm_tokens ?? [];
    if (!tokens.includes(token)) {
      tokens.push(token);
      await this.userRepository.update(userId, { fcm_tokens: tokens });
    }

    return { status: 'success' };
  }
}
