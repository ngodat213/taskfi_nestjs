import { ApiProperty } from '@nestjs/swagger';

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
