export interface IOtpRepository {
  insert(email: string, otp: string, type: string): Promise<void>;
  verifyAndRemove(email: string, otp: string, type: string): Promise<boolean>;
}
