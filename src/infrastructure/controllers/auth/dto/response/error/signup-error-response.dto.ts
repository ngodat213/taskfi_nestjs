import { ApiProperty } from '@nestjs/swagger';

export class SignupErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;
  @ApiProperty({ example: 'Email already exists' })
  message!: string;
  @ApiProperty({ example: 'email_exists' })
  errorCode!: string;
  @ApiProperty({
    example: {
      email: ['email must be an email', 'email should not be empty'],
      password: ['password must be longer than or equal to 6 characters'],
      fullName: ['fullName should not be empty'],
    },
  })
  validationErrors?: Record<string, string[]>;
}
