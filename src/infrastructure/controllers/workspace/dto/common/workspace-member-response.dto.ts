import { ApiProperty } from '@nestjs/swagger';

export class WorkspaceMemberResponseDto {
  @ApiProperty({ example: 'member-123' })
  id!: string;
  @ApiProperty({ example: 'ws-123' })
  workspaceId!: string;
  @ApiProperty({ example: 'user-123' })
  userId!: string;
  @ApiProperty({ example: 'role-123' })
  roleId!: string;
  @ApiProperty({ example: 'datngovantien' })
  username!: string;
  @ApiProperty({ example: 'dat@example.com' })
  email!: string;
  @ApiProperty({ example: 'Owner' })
  roleName!: string;
  @ApiProperty({ example: '+123456789', required: false })
  phone?: string;
  @ApiProperty({ example: 'New York, USA', required: false })
  location?: string;
  @ApiProperty({ example: 'https://example.com/avatar.png', required: false })
  avatar_public_id?: string;
  @ApiProperty({ example: 'Software Engineer', required: false })
  jobTitle?: string;
  @ApiProperty({ example: 'dept-123', required: false })
  departmentId?: string;
  @ApiProperty({ example: 'empType-123', required: false })
  employmentTypeId?: string;
  @ApiProperty({ example: 'Node.js, React', required: false })
  skills?: string;
  @ApiProperty({ example: 'Some note', required: false })
  personalNote?: string;
  @ApiProperty({ example: 'Engineering', required: false })
  department?: string;
  @ApiProperty({ example: 'active', required: false })
  status?: string;
  @ApiProperty({ example: ['Developer'], required: false, type: [String] })
  tags?: string[];
  @ApiProperty()
  createdAt!: Date;
}
