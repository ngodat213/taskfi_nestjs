import { ApiProperty } from '@nestjs/swagger';

export class UpdateWorkspaceErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ example: 'validation_error', required: false })
  errorCode?: string;

  @ApiProperty({
    example: {
      name: ['name must be a string'],
      description: ['description must be a string'],
      logoPublicId: ['logoPublicId must be a string'],
    },
    description: 'Detailed validation errors mapped by field name',
    required: false,
  })
  validationErrors?: Record<string, string[]>;
}
