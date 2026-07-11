import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuditLogRepository } from '@/infrastructure/repositories/audit-log/audit-log.repository';
import { CommentRepository } from '@/infrastructure/repositories/comment/comment.repository';
import { DepartmentRepository } from '@/infrastructure/repositories/department/department.repository';
import { EmploymentTypeRepository } from '@/infrastructure/repositories/employmentType/employmentType.repository';
import { GroupRepository } from '@/infrastructure/repositories/group/group.repository';
import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { MediaRepository } from '@/infrastructure/repositories/media/media.repository';
import { NotificationRepository } from '@/infrastructure/repositories/notification/notification.repository';
import { OtpRepository } from '@/infrastructure/repositories/otp/otp.repository';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { ProjectRepository } from '@/infrastructure/repositories/project/project.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { SprintRepository } from '@/infrastructure/repositories/sprint/sprint.repository';
import { TeamRepository } from '@/infrastructure/repositories/team/team.repository';
import { TokenBlacklistRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist.repository';
import { UserRepository } from '@/infrastructure/repositories/user/user.repository';
import { WorkspaceConfigRepositoryImpl } from '@/infrastructure/repositories/workspace-config/workspace-config.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';
import { WorkspaceRepository } from '@/infrastructure/repositories/workspace/workspace.repository';
import {
  AuditLogEntity,
  AuditLogSchema,
} from '@/infrastructure/schemas/audit-log.schema';
import {
  CommentEntity,
  CommentSchema,
} from '@/infrastructure/schemas/comment.schema';
import {
  DepartmentEntity,
  DepartmentSchema,
} from '@/infrastructure/schemas/department.schema';
import {
  EmploymentTypeEntity,
  EmploymentTypeSchema,
} from '@/infrastructure/schemas/employmentType.schema';
import {
  GroupEntity,
  GroupSchema,
} from '@/infrastructure/schemas/group.schema';
import {
  IssueEntity,
  IssueSchema,
} from '@/infrastructure/schemas/issue.schema';
import {
  MediaAsset,
  MediaAssetSchema,
} from '@/infrastructure/schemas/media.schema';
import {
  NotificationEntity,
  NotificationSchema,
} from '@/infrastructure/schemas/notification.schema';
import { OtpEntity, OtpSchema } from '@/infrastructure/schemas/otp.schema';
import {
  ProjectMemberEntity,
  ProjectMemberSchema,
} from '@/infrastructure/schemas/project-member.schema';
import {
  ProjectEntity,
  ProjectSchema,
} from '@/infrastructure/schemas/project.schema';
import { RoleEntity, RoleSchema } from '@/infrastructure/schemas/role.schema';
import {
  SprintEntity,
  SprintSchema,
} from '@/infrastructure/schemas/sprint.schema';
import { TeamEntity, TeamSchema } from '@/infrastructure/schemas/team.schema';
import {
  TokenBlacklistEntity,
  TokenBlacklistSchema,
} from '@/infrastructure/schemas/token-blacklist.schema';
import { UserEntity, UserSchema } from '@/infrastructure/schemas/user.schema';
import {
  WorkspaceConfigEntity,
  WorkspaceConfigSchema,
} from '@/infrastructure/schemas/workspace-config.schema';
import {
  WorkspaceMemberEntity,
  WorkspaceMemberSchema,
} from '@/infrastructure/schemas/workspace-member.schema';
import {
  WorkspaceEntity,
  WorkspaceSchema,
} from '@/infrastructure/schemas/workspace.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserEntity.name, schema: UserSchema },
      { name: WorkspaceMemberEntity.name, schema: WorkspaceMemberSchema },
      { name: ProjectMemberEntity.name, schema: ProjectMemberSchema },
      { name: RoleEntity.name, schema: RoleSchema },
      { name: WorkspaceEntity.name, schema: WorkspaceSchema },
      { name: OtpEntity.name, schema: OtpSchema },
      { name: TokenBlacklistEntity.name, schema: TokenBlacklistSchema },
      { name: TeamEntity.name, schema: TeamSchema },
      { name: MediaAsset.name, schema: MediaAssetSchema },
      { name: SprintEntity.name, schema: SprintSchema },
      { name: ProjectEntity.name, schema: ProjectSchema },
      { name: IssueEntity.name, schema: IssueSchema },
      { name: WorkspaceConfigEntity.name, schema: WorkspaceConfigSchema },
      { name: GroupEntity.name, schema: GroupSchema },
      { name: GroupEntity.name, schema: GroupSchema },
      { name: CommentEntity.name, schema: CommentSchema },
      { name: AuditLogEntity.name, schema: AuditLogSchema },
      { name: NotificationEntity.name, schema: NotificationSchema },
      { name: DepartmentEntity.name, schema: DepartmentSchema },
      { name: EmploymentTypeEntity.name, schema: EmploymentTypeSchema },
    ]),
  ],
  providers: [
    RoleRepository,
    WorkspaceMemberRepository,
    ProjectMemberRepository,
    UserRepository,
    TokenBlacklistRepository,
    OtpRepository,
    WorkspaceRepository,
    TeamRepository,
    MediaRepository,
    ProjectRepository,
    IssueRepositoryImpl,
    WorkspaceConfigRepositoryImpl,
    CommentRepository,
    AuditLogRepository,
    AuditLogRepository,
    GroupRepository,
    SprintRepository,
    NotificationRepository,
    DepartmentRepository,
    EmploymentTypeRepository,
  ],
  exports: [
    RoleRepository,
    WorkspaceMemberRepository,
    ProjectMemberRepository,
    UserRepository,
    TokenBlacklistRepository,
    OtpRepository,
    WorkspaceRepository,
    TeamRepository,
    MediaRepository,
    ProjectRepository,
    IssueRepositoryImpl,
    WorkspaceConfigRepositoryImpl,
    CommentRepository,
    AuditLogRepository,
    AuditLogRepository,
    GroupRepository,
    SprintRepository,
    NotificationRepository,
    DepartmentRepository,
    EmploymentTypeRepository,
  ],
})
export class RepositoriesModule {}
