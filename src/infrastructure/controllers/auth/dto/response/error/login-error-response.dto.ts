import { ApiProperty } from '@nestjs/swagger';

export class LoginErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Invalid credentials' })
  message!: string;
  @ApiProperty({ example: 'invalid_credentials' })
  errorCode!: string;
  @ApiProperty({
    example: {
      email: ['email must be an email', 'email should not be empty'],
      password: ['password must be a string', 'password should not be empty'],
    },
  })
  validationErrors?: Record<string, string[]>;
}
