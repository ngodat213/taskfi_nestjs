import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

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
    const isValid = await this.otpRepository.verifyAndRemove(
      email,
      otp,
      'signup',
    );
    if (!isValid) {
      this.exceptionsService.badRequestException({
        message: 'auth.error.INVALID_OTP',
      });
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      this.exceptionsService.badRequestException({
        message: 'auth.error.USER_NOT_FOUND',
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
