import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { SignUpDto } from '@/infrastructure/controllers/auth/dto/sign-up/sign-up.dto';

describe('SignUpDto Validation', () => {
  it('should pass validation with valid data', async () => {
    const dto = plainToInstance(SignUpDto, {
      email: 'valid.user@example.com',
      password: 'Password123!',
      full_name: 'John Doe',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  describe('Email Validation', () => {
    it('should fail when email format is invalid', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@invalid-domain',
        password: 'Password123!',
        full_name: 'John Doe',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });

    it('should fail when email is empty', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: '',
        password: 'Password123!',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      const emailError = errors.find((e) => e.property === 'email');
      expect(emailError).toBeDefined();
    });

    it('should trim whitespace and lowercase email', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: '   USER1@EXAMPLE.COM   ',
        password: 'Password123!',
      });

      expect(dto.email).toBe('user1@example.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });

  describe('Password Complexity & Length Validation', () => {
    it('should fail when password is less than 8 characters', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'Pass1!',
      });

      const errors = await validate(dto);
      const passwordError = errors.find((e) => e.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('minLength');
    });

    it('should fail when password lacks uppercase letters', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'password123!',
      });

      const errors = await validate(dto);
      const passwordError = errors.find((e) => e.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('matches');
    });

    it('should fail when password lacks lowercase letters', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'PASSWORD123!',
      });

      const errors = await validate(dto);
      const passwordError = errors.find((e) => e.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('matches');
    });

    it('should fail when password lacks numbers', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'Password!!!',
      });

      const errors = await validate(dto);
      const passwordError = errors.find((e) => e.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('matches');
    });

    it('should fail when password lacks special characters', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'Password123',
      });

      const errors = await validate(dto);
      const passwordError = errors.find((e) => e.property === 'password');
      expect(passwordError).toBeDefined();
      expect(passwordError?.constraints).toHaveProperty('matches');
    });
  });

  describe('Full Name Validation', () => {
    it('should fail when full_name contains HTML/Script tags', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'Password123!',
        full_name: '<script>alert("hack")</script>',
      });

      const errors = await validate(dto);
      const nameError = errors.find((e) => e.property === 'full_name');
      expect(nameError).toBeDefined();
      expect(nameError?.constraints).toHaveProperty('matches');
    });

    it('should fail when full_name exceeds 255 characters', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'Password123!',
        full_name: 'A'.repeat(256),
      });

      const errors = await validate(dto);
      const nameError = errors.find((e) => e.property === 'full_name');
      expect(nameError).toBeDefined();
      expect(nameError?.constraints).toHaveProperty('maxLength');
    });

    it('should trim whitespace from full_name', async () => {
      const dto = plainToInstance(SignUpDto, {
        email: 'user@example.com',
        password: 'Password123!',
        full_name: '   John Doe   ',
      });

      expect(dto.full_name).toBe('John Doe');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });
});
