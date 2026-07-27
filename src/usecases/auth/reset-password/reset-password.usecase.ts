import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class ResetPasswordUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly exceptionsService: IException,
    private readonly bcryptService: IBcryptService,
  ) {}

  async execute(
    email: string,
    otp: string,
    newPassword: string,
  ): Promise<{ status: string; message: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      this.exceptionsService.badRequestException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    if (
      user.status === 'blocked' ||
      user.status === 'banned' ||
      user.status === 'suspended'
    ) {
      this.exceptionsService.forbiddenException({
        message: 'auth.error.USER_BLOCKED',
      });
    }

    const otpStatus = await this.otpRepository.verifyAndRemove(
      email,
      otp,
      'forgot_password',
    );

    if (otpStatus === 'EXPIRED_OTP') {
      this.exceptionsService.badRequestException({
        message: 'auth.error.EXPIRED_OTP',
      });
    }

    if (otpStatus !== 'VALID') {
      this.exceptionsService.badRequestException({
        message: 'auth.error.INVALID_OTP',
      });
    }

    const password_hash = await this.bcryptService.hash(newPassword);
    await this.userRepository.update(user.id as string, { password_hash });

    return {
      status: 'success',
      message: 'auth.message.PASSWORD_RESET_SUCCESS',
    };
  }
}
