import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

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

    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    await this.otpRepository.insert(email, otp, 'signup');

    // TODO: Send email with OTP (Mocked for now)
    // console.log(`[Mock Email] Resend Signup OTP for ${email} is ${otp}`);

    return {
      status: 'success',
      message: 'A new OTP has been sent to your email',
    };
  }
}
