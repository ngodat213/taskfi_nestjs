import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';

export class DeleteAccountUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly exceptionsService: IException,
    private readonly tokenBlacklistRepository: ITokenBlacklistRepository,
  ) {}

  async execute(userId: string): Promise<{ status: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    // Here we can blacklist all tokens associated with the user, if we have a robust session management system
    // For now, we will simply delete the user document
    await this.userRepository.deleteById(userId);

    return { status: 'success' };
  }
}
