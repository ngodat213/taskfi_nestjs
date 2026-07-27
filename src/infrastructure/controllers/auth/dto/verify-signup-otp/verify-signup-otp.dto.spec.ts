import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { VerifySignupOtpDto } from '@/infrastructure/controllers/auth/dto/verify-signup-otp/verify-signup-otp.dto';

describe('VerifySignupOtpDto Validation', () => {
  it('should pass validation with valid email and 6-digit OTP', async () => {
    const dto = plainToInstance(VerifySignupOtpDto, {
      email: 'test@example.com',
      otp: '123456',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail when OTP contains letters or special characters', async () => {
    const dto = plainToInstance(VerifySignupOtpDto, {
      email: 'test@example.com',
      otp: 'abc123',
    });

    const errors = await validate(dto);
    const otpError = errors.find((e) => e.property === 'otp');
    expect(otpError).toBeDefined();
  });

  it('should fail when OTP length is not 6 digits', async () => {
    const dto = plainToInstance(VerifySignupOtpDto, {
      email: 'test@example.com',
      otp: '12345',
    });

    const errors = await validate(dto);
    const otpError = errors.find((e) => e.property === 'otp');
    expect(otpError).toBeDefined();
  });
});
