import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class DeleteAccountUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(userId: string): Promise<{ status: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    await this.userRepository.deleteById(userId);

    return { status: 'success' };
  }
}
