import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  CommentEntity,
  CommentSchema,
} from '@/infrastructure/schemas/comment.schema';
import {
  AuditLogEntity,
  AuditLogSchema,
} from '@/infrastructure/schemas/audit-log.schema';
import { CommentRepository } from '@/infrastructure/repositories/comment/comment.repository';
import { AuditLogRepository } from '@/infrastructure/repositories/audit-log/audit-log.repository';
import {
  ProjectEntity,
  ProjectSchema,
} from '@/infrastructure/schemas/project.schema';
import {
  IssueEntity,
  IssueSchema,
} from '@/infrastructure/schemas/issue.schema';
import {
  WorkspaceConfigEntity,
  WorkspaceConfigSchema,
} from '@/infrastructure/schemas/workspace-config.schema';
import { ProjectRepository } from '@/infrastructure/repositories/project/project.repository';
import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { WorkspaceConfigRepositoryImpl } from '@/infrastructure/repositories/workspace-config/workspace-config.repository';
import { RoleEntity, RoleSchema } from '@/infrastructure/schemas/role.schema';
import {
  WorkspaceMemberEntity,
  WorkspaceMemberSchema,
} from '@/infrastructure/schemas/workspace-member.schema';
import {
  ProjectMemberEntity,
  ProjectMemberSchema,
} from '@/infrastructure/schemas/project-member.schema';
import { UserEntity, UserSchema } from '@/infrastructure/schemas/user.schema';
import { UserRepository } from '@/infrastructure/repositories/user/user.repository';
import {
  TokenBlacklistEntity,
  TokenBlacklistSchema,
} from '@/infrastructure/schemas/token-blacklist.schema';
import { TokenBlacklistRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist.repository';
import { OtpEntity, OtpSchema } from '@/infrastructure/schemas/otp.schema';
import { OtpRepository } from '@/infrastructure/repositories/otp/otp.repository';
import {
  WorkspaceEntity,
  WorkspaceSchema,
} from '@/infrastructure/schemas/workspace.schema';
import { WorkspaceRepository } from '@/infrastructure/repositories/workspace/workspace.repository';
import { TeamEntity, TeamSchema } from '@/infrastructure/schemas/team.schema';
import {
  MediaEntity,
  MediaSchema,
} from '@/infrastructure/schemas/media.schema';
import { TeamRepository } from '@/infrastructure/repositories/team/team.repository';
import { MediaRepository } from '@/infrastructure/repositories/media/media.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WorkspaceMemberEntity.name, schema: WorkspaceMemberSchema },
      { name: ProjectMemberEntity.name, schema: ProjectMemberSchema },
      { name: RoleEntity.name, schema: RoleSchema },
      { name: UserEntity.name, schema: UserSchema },
    ]),
    MongooseModule.forFeature([
      { name: TokenBlacklistEntity.name, schema: TokenBlacklistSchema },
    ]),
    MongooseModule.forFeature([{ name: OtpEntity.name, schema: OtpSchema }]),
    MongooseModule.forFeature([
      { name: WorkspaceEntity.name, schema: WorkspaceSchema },
    ]),
    MongooseModule.forFeature([
      { name: TeamEntity.name, schema: TeamSchema },
      { name: MediaEntity.name, schema: MediaSchema },
      { name: ProjectEntity.name, schema: ProjectSchema },
      { name: IssueEntity.name, schema: IssueSchema },
      { name: WorkspaceConfigEntity.name, schema: WorkspaceConfigSchema },
      { name: CommentEntity.name, schema: CommentSchema },
      { name: AuditLogEntity.name, schema: AuditLogSchema },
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
  ],
})
export class RepositoriesModule {}
