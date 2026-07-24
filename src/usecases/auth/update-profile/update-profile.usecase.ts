import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class UpdateProfileUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    fullName?: string,
    avatarPublicId?: string,
  ): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'user.error.NOT_FOUND',
      });
      throw new Error();
    }

    const updatePayload: Partial<User> = {};
    if (fullName !== undefined) {
      updatePayload.full_name = fullName;
    }
    if (avatarPublicId !== undefined) {
      updatePayload.avatarPublicId = avatarPublicId;
    }

    if (Object.keys(updatePayload).length > 0) {
      const updatedUser = await this.userRepository.update(
        userId,
        updatePayload,
      );
      if (!updatedUser) {
        this.exceptionsService.internalServerErrorException({
          message: 'user.error.UPDATE_FAILED',
        });
        throw new Error();
      }
      return updatedUser;
    }

    return user;
  }
}
