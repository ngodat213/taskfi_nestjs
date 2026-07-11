import { ApiProperty } from '@nestjs/swagger';

export class UpdateWorkspaceMemberErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'workspace.error.UPDATE_FAILED' })
  message!: string;

  @ApiProperty({ example: 'UPDATE_FAILED', required: false })
  errorCode?: string;

  @ApiProperty({
    example: {
      roleId: ['roleId must be a valid UUID'],
    },
    required: false,
  })
  validationErrors?: Record<string, string[]>;
}
