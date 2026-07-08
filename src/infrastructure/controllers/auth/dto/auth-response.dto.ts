import { ApiProperty } from '@nestjs/swagger';

export class TokenResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  token!: string;

  @ApiProperty({ example: 'dGhpcy1pcy1hLXJlZnJlc2gtdG9rZW4...' })
  refreshToken!: string;
}

export class SignupResponseDto {
  @ApiProperty({ example: 'success' })
  status!: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  userId!: string;

  @ApiProperty({ example: 'user@example.com' })
  email!: string;
}

export class StatusMessageResponseDto {
  @ApiProperty({ example: 'success' })
  status!: string;

  @ApiProperty({ example: 'Operation completed successfully' })
  message!: string;
}

export class StatusResponseDto {
  @ApiProperty({ example: 'success' })
  status!: string;
}

export class UserResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id!: string;

  @ApiProperty({ example: 'user@example.com' })
  email!: string;

  @ApiProperty({ example: 'user', description: 'Can be user or admin' })
  global_role?: string;

  @ApiProperty({ example: 'Dat Ngo', required: false })
  full_name?: string;

  @ApiProperty({ example: 'https://example.com/avatar.jpg', required: false })
  avatar_url?: string;

  @ApiProperty({ example: 'active' })
  status?: string;

  @ApiProperty({ example: true })
  is_email_verified?: boolean;

  @ApiProperty({ example: '2023-10-01T12:00:00.000Z' })
  createdAt?: Date;

  @ApiProperty({ example: '2023-10-01T12:00:00.000Z' })
  updatedAt?: Date;
}

export class WrappedTokenResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: TokenResponseDto })
  data!: TokenResponseDto;
}

export class WrappedSignupResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: SignupResponseDto })
  data!: SignupResponseDto;
}

export class WrappedStatusMessageResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: StatusMessageResponseDto })
  data!: StatusMessageResponseDto;
}

export class WrappedStatusResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: StatusResponseDto })
  data!: StatusResponseDto;
}

export class WrappedUserResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
  @ApiProperty({ example: 'Operation successful' })
  message!: string;
  @ApiProperty({ type: UserResponseDto })
  data!: UserResponseDto;
}

export class ErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ example: 'validation_error', required: false })
  errorCode?: string;

  @ApiProperty({
    example: {
      fieldName: ['error message 1', 'error message 2'],
      otherField: ['must not be empty'],
    },
    description: 'Detailed validation errors mapped by field name',
    required: false,
  })
  validationErrors?: Record<string, string[]>;
}

export class LoginErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Invalid credentials' }) message!: string;
  @ApiProperty({ example: 'invalid_credentials' }) errorCode!: string;
  @ApiProperty({
    example: {
      email: ['email must be an email', 'email should not be empty'],
      password: ['password must be a string', 'password should not be empty'],
    },
  })
  validationErrors?: Record<string, string[]>;
}

export class SignupErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Email already exists' }) message!: string;
  @ApiProperty({ example: 'email_exists' }) errorCode!: string;
  @ApiProperty({
    example: {
      email: ['email must be an email', 'email should not be empty'],
      password: ['password must be longer than or equal to 6 characters'],
      fullName: ['fullName should not be empty'],
    },
  })
  validationErrors?: Record<string, string[]>;
}

export class VerifyEmailErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Invalid or expired OTP' }) message!: string;
  @ApiProperty({ example: 'invalid_otp' }) errorCode!: string;
}

export class ResendOtpErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'User already verified' }) message!: string;
  @ApiProperty({ example: 'already_verified' }) errorCode!: string;
}

export class RefreshErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Invalid refresh token' }) message!: string;
  @ApiProperty({ example: 'invalid_refresh_token' }) errorCode!: string;
}

export class ForgotPasswordErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'User not found' }) message!: string;
  @ApiProperty({ example: 'user_not_found' }) errorCode!: string;
}

export class ResetPasswordErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Invalid or expired OTP' }) message!: string;
  @ApiProperty({ example: 'invalid_otp' }) errorCode!: string;
  @ApiProperty({
    example: {
      email: ['email must be an email'],
      otp: ['otp should not be empty'],
      newPassword: ['password must be at least 6 characters'],
    },
  })
  validationErrors?: Record<string, string[]>;
}

export class FcmErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Validation failed' }) message!: string;
  @ApiProperty({ example: 'validation_error' }) errorCode!: string;
  @ApiProperty({ example: { token: ['token should not be empty'] } })
  validationErrors?: Record<string, string[]>;
}

export class UnauthorizedErrorResponseDto {
  @ApiProperty({ example: false }) success!: boolean;
  @ApiProperty({ example: 'Unauthorized' }) message!: string;
  @ApiProperty({ example: 'unauthorized' }) errorCode!: string;
}
