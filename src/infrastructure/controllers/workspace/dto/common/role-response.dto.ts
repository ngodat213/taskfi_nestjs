import { ApiProperty } from '@nestjs/swagger';

export class RoleResponseDto {
  @ApiProperty({ example: 'role-123' })
  id!: string;

  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;

  @ApiProperty({ example: 'Manager' })
  name!: string;

  @ApiProperty({ example: 'Workspace Manager', required: false })
  description?: string;

  @ApiProperty({ example: ['workspace:update', 'task:create'] })
  permissions!: string[];

  @ApiProperty({ example: 'workspace', enum: ['workspace', 'project'] })
  scope!: 'workspace' | 'project';

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
