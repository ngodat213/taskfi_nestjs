import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';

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
        message: 'If email exists, an OTP has been sent.',
      };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    await this.otpRepository.insert(email, otp, 'forgot_password');

    return {
      status: 'success',
      message: 'If email exists, an OTP has been sent.',
    };
  }
}
