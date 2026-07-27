import { IException } from '@/domain/exceptions/exceptions.interface';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class ForgotPasswordUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly exceptionsService?: IException,
  ) {}

  async execute(email: string): Promise<{ status: string; message: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      return {
        status: 'success',
        message: 'auth.message.OTP_SENT',
      };
    }

    const existingOtp = await this.otpRepository.findByEmailAndType(
      email,
      'forgot_password',
    );

    if (existingOtp && this.exceptionsService) {
      const now = Date.now();
      const lastSentTime = existingOtp.lastSentAt
        ? existingOtp.lastSentAt.getTime()
        : existingOtp.createdAt
          ? existingOtp.createdAt.getTime()
          : now;

      // FP-02: 60s Cooldown
      if (now - lastSentTime < 60000) {
        this.exceptionsService.tooManyRequestsException({
          message: 'auth.error.TOO_MANY_REQUESTS_COOLDOWN',
        });
      }
    }

    const isDev = process.env.NODE_ENV !== 'production';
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
