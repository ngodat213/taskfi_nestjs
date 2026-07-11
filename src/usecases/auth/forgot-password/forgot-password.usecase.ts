import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class ForgotPasswordUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
  ) {}

  async execute(email: string): Promise<{ status: string; message: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      return {
        status: 'success',
        message: 'auth.message.OTP_SENT',
      };
    }

    const isDev = process.env.NODE_ENV === 'development';
    const otp = isDev
      ? '000000'
      : Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    await this.otpRepository.insert(email, otp, 'forgot_password');

    return {
      status: 'success',
      message: 'auth.message.OTP_SENT',
    };
  }
}
