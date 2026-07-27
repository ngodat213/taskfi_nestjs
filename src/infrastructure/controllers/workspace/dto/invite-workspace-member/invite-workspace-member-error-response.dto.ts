import { ApiProperty } from '@nestjs/swagger';

export class InviteWorkspaceMemberErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ example: 'validation_error', required: false })
  errorCode?: string;

  @ApiProperty({
    example: {
      email: ['email must be an email', 'email should not be empty'],
      roleIds: ['roleIds must be an array of strings'],
    },
    description: 'Detailed validation errors mapped by field name',
    required: false,
  })
  validationErrors?: Record<string, string[]>;
}
