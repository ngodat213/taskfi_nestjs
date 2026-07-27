import { IException } from '@/domain/exceptions/exceptions.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class VerifyEmailUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    email: string,
    otp: string,
  ): Promise<{ status: string; message: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      this.exceptionsService.badRequestException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    if (user.is_email_verified === true) {
      this.exceptionsService.badRequestException({
        message: 'auth.error.EMAIL_ALREADY_VERIFIED',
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
      'signup',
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

    await this.userRepository.update(user.id as string, {
      is_email_verified: true,
      status: 'active',
    });

    return {
      status: 'success',
      message: 'auth.message.EMAIL_VERIFIED_SUCCESS',
    };
  }
}
