import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { LoginDto } from '@/infrastructure/controllers/auth/dto/login/login.dto';

describe('LoginDto Validation', () => {
  it('should pass validation with valid email and password', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'test@example.com',
      password: 'Password123!',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should auto trim and lowercase email input', () => {
    const dto = plainToInstance(LoginDto, {
      email: '  USER1@EXAMPLE.COM  ',
      password: 'Password123!',
    });

    expect(dto.email).toBe('user1@example.com');
  });

  it('should fail when email format is invalid', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'invalid-email',
      password: 'Password123!',
    });

    const errors = await validate(dto);
    const emailError = errors.find((e) => e.property === 'email');
    expect(emailError).toBeDefined();
  });

  it('should fail when email or password is missing', async () => {
    const dto = plainToInstance(LoginDto, {
      email: '',
      password: '',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
