import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ example: 'validation_error', required: false })
  errorCode?: string;

  @ApiProperty({
    example: {
      name: ['name should not be empty', 'name must be a string'],
      permissions: ['permissions must be an array of strings'],
    },
    description: 'Detailed validation errors mapped by field name',
    required: false,
  })
  validationErrors?: Record<string, string[]>;
}
