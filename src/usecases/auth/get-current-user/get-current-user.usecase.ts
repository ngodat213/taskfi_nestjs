import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class GetCurrentUserUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(userId: string): Promise<Omit<User, 'password_hash'>> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    const userWithoutPassword = { ...user };
    delete userWithoutPassword.password_hash;
    return userWithoutPassword;
  }
}
