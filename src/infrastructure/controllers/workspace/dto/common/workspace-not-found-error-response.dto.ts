import { ApiProperty } from '@nestjs/swagger';

export class WorkspaceNotFoundErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Workspace not found' })
  message!: string;

  @ApiProperty({ example: 'workspace_not_found' })
  errorCode!: string;
}
