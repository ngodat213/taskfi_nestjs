import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { AttachmentDto } from '@/infrastructure/controllers/issue/dto/request/update-issue.dto';

export class IssueUserDto {
  @ApiProperty({ example: 'usr_123' })
  id!: string;

  @ApiPropertyOptional({ example: 'Nguyễn Văn A' })
  name?: string;

  @ApiPropertyOptional({ example: 'a@example.com' })
  email?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../avatar.png' })
  avatarUrl?: string;

  @ApiPropertyOptional({ example: 'Software Engineer' })
  jobTitle?: string;
}

export class IssueResponseDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  projectId!: string;
  @ApiProperty()
  issueKey!: string;
  @ApiProperty()
  type!: string;
  @ApiProperty()
  status!: string;
  @ApiProperty()
  summary!: string;
  @ApiPropertyOptional()
  description?: string;
  @ApiProperty()
  reporterId!: string;
  @ApiPropertyOptional({ type: IssueUserDto })
  reporter?: IssueUserDto;
  @ApiPropertyOptional()
  assigneeId?: string;
  @ApiPropertyOptional({ type: IssueUserDto })
  assignee?: IssueUserDto;
  @ApiPropertyOptional()
  priority?: string;
  @ApiPropertyOptional()
  parentId?: string | null;
  @ApiPropertyOptional()
  sprintId?: string;
  @ApiPropertyOptional()
  storyPoints?: number;
  @ApiPropertyOptional()
  originalEstimateSeconds?: number;
  @ApiPropertyOptional()
  remainingEstimateSeconds?: number;
  @ApiPropertyOptional()
  timeSpentSeconds?: number;
  @ApiPropertyOptional()
  dueDate?: Date;
  @ApiPropertyOptional()
  links?: unknown[];
  @ApiPropertyOptional({ type: [AttachmentDto] })
  attachments?: AttachmentDto[];
  @ApiProperty()
  createdAt!: Date;
  @ApiProperty()
  updatedAt!: Date;
}
