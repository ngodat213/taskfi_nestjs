import { Module } from '@nestjs/common';

import { AuditLogSqlRepository } from '@/infrastructure/repositories/audit-log/audit-log-sql.repository';
import { CommentSqlRepository } from '@/infrastructure/repositories/comment/comment-sql.repository';
import { DepartmentSqlRepository } from '@/infrastructure/repositories/department/department-sql.repository';
import { EmploymentTypeSqlRepository } from '@/infrastructure/repositories/employmentType/employment-type-sql.repository';
import { GroupMemberSqlRepository } from '@/infrastructure/repositories/group-member/group-member-sql.repository';
import { GroupSqlRepository } from '@/infrastructure/repositories/group/group-sql.repository';
import { IssueSqlRepositoryImpl } from '@/infrastructure/repositories/issue/issue-sql.repository';
import { MediaSqlRepository } from '@/infrastructure/repositories/media/media-sql.repository';
import { NotificationSqlRepository } from '@/infrastructure/repositories/notification/notification-sql.repository';
import { OtpSqlRepository } from '@/infrastructure/repositories/otp/otp-sql.repository';
import { ProjectMemberSqlRepository } from '@/infrastructure/repositories/project-member/project-member-sql.repository';
import { ProjectSqlRepository } from '@/infrastructure/repositories/project/project-sql.repository';
import { RetroCommentSqlRepositoryImpl } from '@/infrastructure/repositories/retro-comment/retro-comment-sql.repository';
import { RetroItemSqlRepositoryImpl } from '@/infrastructure/repositories/retro-item/retro-item-sql.repository';
import { RetroSessionSqlRepositoryImpl } from '@/infrastructure/repositories/retro-session/retro-session-sql.repository';
import { RetroVoteSqlRepositoryImpl } from '@/infrastructure/repositories/retro-vote/retro-vote-sql.repository';
import { RoleSqlRepository } from '@/infrastructure/repositories/role/role-sql.repository';
import { SprintSqlRepository } from '@/infrastructure/repositories/sprint/sprint-sql.repository';
import { SystemConfigSqlRepositoryImpl } from '@/infrastructure/repositories/system-config/system-config-sql.repository';
import { TeamSqlRepository } from '@/infrastructure/repositories/team/team-sql.repository';
import { TokenBlacklistSqlRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist-sql.repository';
import { UserSqlRepository } from '@/infrastructure/repositories/user/user-sql.repository';
import { WorkspaceConfigSqlRepositoryImpl } from '@/infrastructure/repositories/workspace-config/workspace-config-sql.repository';
import { WorkspaceMemberSqlRepository } from '@/infrastructure/repositories/workspace-member/workspace-member-sql.repository';
import { WorkspaceSqlRepository } from '@/infrastructure/repositories/workspace/workspace-sql.repository';
import { PrismaModule } from '@/infrastructure/services/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [
    RoleSqlRepository,
    WorkspaceMemberSqlRepository,
    ProjectMemberSqlRepository,
    UserSqlRepository,
    TokenBlacklistSqlRepository,
    OtpSqlRepository,
    WorkspaceSqlRepository,
    TeamSqlRepository,
    MediaSqlRepository,
    ProjectSqlRepository,
    IssueSqlRepositoryImpl,
    WorkspaceConfigSqlRepositoryImpl,
    CommentSqlRepository,
    AuditLogSqlRepository,
    GroupSqlRepository,
    GroupMemberSqlRepository,
    SprintSqlRepository,
    NotificationSqlRepository,
    DepartmentSqlRepository,
    EmploymentTypeSqlRepository,
    SystemConfigSqlRepositoryImpl,
    RetroSessionSqlRepositoryImpl,
    RetroItemSqlRepositoryImpl,
    RetroVoteSqlRepositoryImpl,
    RetroCommentSqlRepositoryImpl,
  ],
  exports: [
    RoleSqlRepository,
    WorkspaceMemberSqlRepository,
    ProjectMemberSqlRepository,
    UserSqlRepository,
    TokenBlacklistSqlRepository,
    OtpSqlRepository,
    WorkspaceSqlRepository,
    TeamSqlRepository,
    MediaSqlRepository,
    ProjectSqlRepository,
    IssueSqlRepositoryImpl,
    WorkspaceConfigSqlRepositoryImpl,
    CommentSqlRepository,
    AuditLogSqlRepository,
    GroupSqlRepository,
    GroupMemberSqlRepository,
    SprintSqlRepository,
    NotificationSqlRepository,
    DepartmentSqlRepository,
    EmploymentTypeSqlRepository,
    SystemConfigSqlRepositoryImpl,
    RetroSessionSqlRepositoryImpl,
    RetroItemSqlRepositoryImpl,
    RetroVoteSqlRepositoryImpl,
    RetroCommentSqlRepositoryImpl,
  ],
})
export class RepositoriesModule {}
