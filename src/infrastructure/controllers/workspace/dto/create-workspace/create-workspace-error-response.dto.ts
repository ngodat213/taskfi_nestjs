import { ApiProperty } from '@nestjs/swagger';

export class CreateWorkspaceErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ example: 'validation_error', required: false })
  errorCode?: string;

  @ApiProperty({
    example: {
      name: ['name should not be empty', 'name must be a string'],
      description: ['description must be a string'],
      logoPublicId: ['logoPublicId must be a string'],
    },
    description: 'Detailed validation errors mapped by field name',
    required: false,
  })
  validationErrors?: Record<string, string[]>;
}
