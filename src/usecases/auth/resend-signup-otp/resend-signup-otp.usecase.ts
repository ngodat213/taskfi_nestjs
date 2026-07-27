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

    if (
      user.status === 'blocked' ||
      user.status === 'banned' ||
      user.status === 'suspended'
    ) {
      this.exceptionsService.forbiddenException({
        message: 'auth.error.USER_BLOCKED',
      });
    }

    const existingOtp = await this.otpRepository.findByEmailAndType(
      email,
      'signup',
    );

    let resendCount = 1;
    if (existingOtp) {
      const now = Date.now();
      const lastSentTime = existingOtp.lastSentAt
        ? existingOtp.lastSentAt.getTime()
        : existingOtp.createdAt
          ? existingOtp.createdAt.getTime()
          : now;

      // RO-02: 60s Cooldown
      if (now - lastSentTime < 60000) {
        this.exceptionsService.tooManyRequestsException({
          message: 'auth.error.TOO_MANY_REQUESTS_COOLDOWN',
        });
      }

      // RO-04: Daily Quota (Max 5 times)
      const count = existingOtp.resendCount ?? 1;
      if (count >= 5) {
        this.exceptionsService.tooManyRequestsException({
          message: 'auth.error.DAILY_OTP_QUOTA_EXCEEDED',
        });
      }
      resendCount = count + 1;
    }

    const isDev = process.env.NODE_ENV !== 'production';
    const otp = isDev
      ? '000000'
      : Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits

    await this.otpRepository.insert(email, otp, 'signup', resendCount);

    return {
      status: 'success',
      message: 'auth.message.NEW_OTP_SENT',
    };
  }
}
