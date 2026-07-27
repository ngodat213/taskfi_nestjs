export interface IOtpRepository {
  insert(
    email: string,
    otp: string,
    type: string,
    resendCount?: number,
  ): Promise<void>;
  findByEmailAndType(
    email: string,
    type: string,
  ): Promise<{
    email: string;
    otp: string;
    type: string;
    createdAt?: Date;
    lastSentAt?: Date;
    resendCount?: number;
  } | null>;
  verifyAndRemove(
    email: string,
    otp: string,
    type: string,
  ): Promise<'VALID' | 'INVALID_OTP' | 'EXPIRED_OTP'>;
}
