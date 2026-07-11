import { IException } from '@/domain/exceptions/exceptions.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class ResendSignupOtpUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(email: string): Promise<{ status: string; message: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    if (user.is_email_verified === true) {
      this.exceptionsService.badRequestException({
        message: 'auth.error.EMAIL_ALREADY_VERIFIED',
      });
    }

    const isDev = process.env.NODE_ENV === 'development';
    const otp = isDev
      ? '000000'
      : Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    await this.otpRepository.insert(email, otp, 'signup');

    return {
      status: 'success',
      message: 'auth.message.NEW_OTP_SENT',
    };
  }
}
