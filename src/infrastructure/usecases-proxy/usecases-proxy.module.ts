import { DynamicModule, Module } from '@nestjs/common';

import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';
import { EnvironmentConfigService } from '@/infrastructure/config/environment-config/environment-config.service';
import { ExceptionsModule } from '@/infrastructure/exceptions/exceptions.module';
import { ExceptionsService } from '@/infrastructure/exceptions/exceptions.service';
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
import { ProjectSqlRepository } from '@/infrastructure/repositories/project/project-sql.repository';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';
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
import { BcryptModule } from '@/infrastructure/services/bcrypt.module';
import { BcryptService } from '@/infrastructure/services/bcrypt.service';
import { CloudinaryModule } from '@/infrastructure/services/cloudinary/cloudinary.module';
import { CloudinaryService } from '@/infrastructure/services/cloudinary/cloudinary.service';
import { JwtTokenModule } from '@/infrastructure/services/jwt.module';
import { JwtTokenService } from '@/infrastructure/services/jwt.service';
import { DeleteAccountUseCases } from '@/usecases/auth/delete-account/delete-account.usecase';
import { ForgotPasswordUseCases } from '@/usecases/auth/forgot-password/forgot-password.usecase';
import { GetCurrentUserUseCases } from '@/usecases/auth/get-current-user/get-current-user.usecase';
import { LoginUseCases } from '@/usecases/auth/login/login.usecase';
import { LogoutUseCases } from '@/usecases/auth/logout/logout.usecase';
import { RefreshTokenUseCases } from '@/usecases/auth/refresh-token/refresh-token.usecase';
import { RegisterFcmUseCases } from '@/usecases/auth/register-fcm/register-fcm.usecase';
import { ResendSignupOtpUseCases } from '@/usecases/auth/resend-signup-otp/resend-signup-otp.usecase';
import { ResetPasswordUseCases } from '@/usecases/auth/reset-password/reset-password.usecase';
import { SignupUseCases } from '@/usecases/auth/signup/signup.usecase';
import { UpdateProfileUseCases } from '@/usecases/auth/update-profile/update-profile.usecase';
import { VerifyEmailUseCases } from '@/usecases/auth/verify-email/verify-email.usecase';
import { CreateDepartmentUseCase } from '@/usecases/department/create-department/create-department.usecase';
import { DeleteDepartmentUseCase } from '@/usecases/department/delete-department/delete-department.usecase';
import { GetDepartmentsUseCase } from '@/usecases/department/get-departments/get-departments.usecase';
import { UpdateDepartmentUseCase } from '@/usecases/department/update-department/update-department.usecase';
import { CreateEmploymentTypeUseCase } from '@/usecases/employment-type/create-employment-type/create-employment-type.usecase';
import { DeleteEmploymentTypeUseCase } from '@/usecases/employment-type/delete-employment-type/delete-employment-type.usecase';
import { GetEmploymentTypesUseCase } from '@/usecases/employment-type/get-employment-types/get-employment-types.usecase';
import { UpdateEmploymentTypeUseCase } from '@/usecases/employment-type/update-employment-type/update-employment-type.usecase';
import { CreateGroupUseCase } from '@/usecases/group/create-group/create-group.usecase';
import { DeleteGroupUseCase } from '@/usecases/group/delete-group/delete-group.usecase';
import { GetGroupUseCase } from '@/usecases/group/get-group/get-group.usecase';
import { GetGroupsUseCase } from '@/usecases/group/get-groups/get-groups.usecase';
import { UpdateGroupUseCase } from '@/usecases/group/update-group/update-group.usecase';
import { AddCommentUseCases } from '@/usecases/issue/add-comment/add-comment.usecase';
import { CreateIssueUseCase } from '@/usecases/issue/create-issue/create-issue.usecase';
import { DeleteIssueUseCase } from '@/usecases/issue/delete-issue/delete-issue.usecase';
import { GetActivitiesUseCases } from '@/usecases/issue/get-activities/get-activities.usecase';
import { GetCommentsUseCases } from '@/usecases/issue/get-comments/get-comments.usecase';
import { GetIssueChildrenUseCase } from '@/usecases/issue/get-issue-children/get-issue-children.usecase';
import { GetIssueStatsUseCase } from '@/usecases/issue/get-issue-stats/get-issue-stats.usecase';
import { GetIssueUseCase } from '@/usecases/issue/get-issue/get-issue.usecase';
import { GetIssuesUseCase } from '@/usecases/issue/get-issues/get-issues.usecase';
import { LinkIssueUseCase } from '@/usecases/issue/link-issue/link-issue.usecase';
import { UnlinkIssueUseCase } from '@/usecases/issue/unlink-issue/unlink-issue.usecase';
import { UpdateIssueUseCase } from '@/usecases/issue/update-issue/update-issue.usecase';
import { CleanupOrphanedMediaUseCase } from '@/usecases/media/cleanup-orphaned-media/cleanup-orphaned-media.usecase';
import { DeleteImageUseCase } from '@/usecases/media/delete-image/delete-image.usecase';
import { UploadImageUseCase } from '@/usecases/media/upload-image/upload-image.usecase';
import { GetNotificationsUseCase } from '@/usecases/notification/get-notifications/get-notifications.usecase';
import { MarkNotificationReadUseCase } from '@/usecases/notification/mark-notification-read/mark-notification-read.usecase';
import { CreateProjectUseCase } from '@/usecases/project/create-project/create-project.usecase';
import { DeleteProjectUseCase } from '@/usecases/project/delete-project/delete-project.usecase';
import { GetProjectUseCase } from '@/usecases/project/get-project/get-project.usecase';
import { GetProjectsUseCase } from '@/usecases/project/get-projects/get-projects.usecase';
import { UpdateProjectUseCase } from '@/usecases/project/update-project/update-project.usecase';
import { AddRetroCommentUseCase } from '@/usecases/retro/add-retro-comment/add-retro-comment.usecase';
import { CreateRetroItemUseCase } from '@/usecases/retro/create-retro-item/create-retro-item.usecase';
import { CreateRetroSessionUseCase } from '@/usecases/retro/create-retro-session/create-retro-session.usecase';
import { DeleteRetroItemUseCase } from '@/usecases/retro/delete-retro-item/delete-retro-item.usecase';
import { GetRetroCommentsUseCase } from '@/usecases/retro/get-retro-comments/get-retro-comments.usecase';
import { GetRetroSessionDetailUseCase } from '@/usecases/retro/get-retro-session-detail/get-retro-session-detail.usecase';
import { GetRetroSessionsUseCase } from '@/usecases/retro/get-retro-sessions/get-retro-sessions.usecase';
import { ToggleRetroVoteUseCase } from '@/usecases/retro/toggle-retro-vote/toggle-retro-vote.usecase';
import { UpdateRetroItemUseCase } from '@/usecases/retro/update-retro-item/update-retro-item.usecase';
import { UpdateRetroSessionUseCase } from '@/usecases/retro/update-retro-session/update-retro-session.usecase';
import { CreateRoleUseCase } from '@/usecases/role/create-role/create-role.usecase';
import { DeleteRoleUseCase } from '@/usecases/role/delete-role/delete-role.usecase';
import { GetRolesUseCase } from '@/usecases/role/get-roles/get-roles.usecase';
import { UpdateRoleUseCase } from '@/usecases/role/update-role/update-role.usecase';
import { StartSprintUseCase } from '@/usecases/sprint/start-sprint/start-sprint.usecase';
import { GetSystemConfigUseCase } from '@/usecases/system-config/get-system-config/get-system-config.usecase';
import { UpdateSystemConfigUseCase } from '@/usecases/system-config/update-system-config/update-system-config.usecase';
import { AssignUserToTeamUseCase } from '@/usecases/team/assign-user-to-team/assign-user-to-team.usecase';
import { CreateTeamUseCase } from '@/usecases/team/create-team/create-team.usecase';
import { DeleteTeamUseCase } from '@/usecases/team/delete-team/delete-team.usecase';
import { GetWorkspaceConfigUseCase } from '@/usecases/workspace-config/get-workspace-config/get-workspace-config.usecase';
import { UpdateWorkspaceConfigUseCase } from '@/usecases/workspace-config/update-workspace-config/update-workspace-config.usecase';
import { CreateWorkspaceUseCase } from '@/usecases/workspace/create-workspace/create-workspace.usecase';
import { DeleteWorkspaceMemberUseCase } from '@/usecases/workspace/delete-workspace-member/delete-workspace-member.usecase';
import { DeleteWorkspaceUseCase } from '@/usecases/workspace/delete-workspace/delete-workspace.usecase';
import { GetWorkspaceMembersUseCase } from '@/usecases/workspace/get-workspace-members/get-workspace-members.usecase';
import { GetWorkspacesUseCase } from '@/usecases/workspace/get-workspaces/get-workspaces.usecase';
import { InviteWorkspaceMemberUseCase } from '@/usecases/workspace/invite-workspace-member/invite-workspace-member.usecase';
import { UpdateWorkspaceMemberUseCase } from '@/usecases/workspace/update-workspace-member/update-workspace-member.usecase';
import { UpdateWorkspaceUseCase } from '@/usecases/workspace/update-workspace/update-workspace.usecase';

@Module({
  imports: [
    ExceptionsModule,
    RepositoriesModule,
    EnvironmentConfigModule,
    BcryptModule,
    JwtTokenModule,
    CloudinaryModule,
  ],
})
export class UsecasesProxyModule {
  static LOGIN_USECASES_PROXY = 'LoginUseCasesProxy';
  static SIGNUP_USECASES_PROXY = 'SignUpUseCasesProxy';
  static REQUEST_PASSWORD_RESET_PROXY = 'RequestPasswordResetProxy';
  static RESET_PASSWORD_PROXY = 'ResetPasswordProxy';
  static LOGOUT_PROXY = 'LogoutProxy';
  static REFRESH_TOKEN_PROXY = 'RefreshTokenProxy';
  static VERIFY_SIGNUP_OTP_PROXY = 'VerifySignupOtpProxy';
  static GET_CURRENT_USER_PROXY = 'GetCurrentUserProxy';
  static RESEND_SIGNUP_OTP_PROXY = 'ResendSignupOtpProxy';
  static REGISTER_FCM_PROXY = 'RegisterFcmProxy';
  static DELETE_ACCOUNT_PROXY = 'DeleteAccountProxy';
  static UPDATE_PROFILE_PROXY = 'UpdateProfileProxy';
  static UPLOAD_IMAGE_PROXY = 'UploadImageUseCaseProxy';
  static DELETE_IMAGE_PROXY = 'DeleteImageUseCaseProxy';
  static CLEANUP_ORPHANED_MEDIA_PROXY = 'CleanupOrphanedMediaUseCaseProxy';
  static CREATE_WORKSPACE_PROXY = 'CreateWorkspaceUseCaseProxy';
  static DELETE_WORKSPACE_PROXY = 'DeleteWorkspaceUseCaseProxy';
  static UPDATE_WORKSPACE_PROXY = 'UpdateWorkspaceUseCaseProxy';
  static GET_WORKSPACES_PROXY = 'GetWorkspacesUseCaseProxy';
  static GET_WORKSPACE_CONFIG_PROXY = 'GetWorkspaceConfigUseCaseProxy';
  static UPDATE_WORKSPACE_CONFIG_PROXY = 'UpdateWorkspaceConfigUseCaseProxy';
  static CREATE_TEAM_PROXY = 'CreateTeamUseCaseProxy';
  static ASSIGN_USER_TO_TEAM_PROXY = 'AssignUserToTeamUseCaseProxy';
  static DELETE_TEAM_PROXY = 'DeleteTeamUseCaseProxy';
  static CREATE_ROLE_PROXY = 'CreateRoleUseCaseProxy';
  static GET_ROLES_PROXY = 'GetRolesUseCaseProxy';
  static UPDATE_ROLE_PROXY = 'UpdateRoleUseCaseProxy';
  static DELETE_ROLE_PROXY = 'DeleteRoleUseCaseProxy';
  static GET_WORKSPACE_MEMBERS_PROXY = 'GetWorkspaceMembersUseCaseProxy';
  static INVITE_WORKSPACE_MEMBER_PROXY = 'InviteWorkspaceMemberUseCaseProxy';
  static UPDATE_WORKSPACE_MEMBER_PROXY = 'UpdateWorkspaceMemberUseCaseProxy';
  static DELETE_WORKSPACE_MEMBER_PROXY = 'DeleteWorkspaceMemberUseCaseProxy';
  static CREATE_PROJECT_PROXY = 'CreateProjectUseCaseProxy';
  static GET_PROJECTS_PROXY = 'GetProjectsUseCaseProxy';
  static GET_PROJECT_PROXY = 'GetProjectUseCaseProxy';
  static UPDATE_PROJECT_PROXY = 'UpdateProjectUseCaseProxy';
  static DELETE_PROJECT_PROXY = 'DeleteProjectUseCaseProxy';
  static GET_SYSTEM_CONFIG_PROXY = 'GetSystemConfigProxy';
  static UPDATE_SYSTEM_CONFIG_PROXY = 'UpdateSystemConfigProxy';
  static CREATE_GROUP_PROXY = 'CreateGroupUseCaseProxy';
  static GET_GROUPS_PROXY = 'GetGroupsUseCaseProxy';
  static GET_GROUP_PROXY = 'GetGroupUseCaseProxy';
  static UPDATE_GROUP_PROXY = 'UpdateGroupUseCaseProxy';
  static DELETE_GROUP_PROXY = 'DeleteGroupUseCaseProxy';
  static CREATE_DEPARTMENT_PROXY = 'CreateDepartmentUseCaseProxy';
  static GET_DEPARTMENTS_PROXY = 'GetDepartmentsUseCaseProxy';
  static UPDATE_DEPARTMENT_PROXY = 'UpdateDepartmentUseCaseProxy';
  static DELETE_DEPARTMENT_PROXY = 'DeleteDepartmentUseCaseProxy';

  static CREATE_EMPLOYMENT_TYPE_PROXY = 'CreateEmploymentTypeUseCaseProxy';
  static GET_EMPLOYMENT_TYPES_PROXY = 'GetEmploymentTypesUseCaseProxy';
  static UPDATE_EMPLOYMENT_TYPE_PROXY = 'UpdateEmploymentTypeUseCaseProxy';
  static DELETE_EMPLOYMENT_TYPE_PROXY = 'DeleteEmploymentTypeUseCaseProxy';
  static START_SPRINT_PROXY = 'StartSprintUseCaseProxy';
  static GET_NOTIFICATIONS_PROXY = 'GetNotificationsUseCaseProxy';
  static MARK_NOTIFICATION_READ_PROXY = 'MarkNotificationReadUseCaseProxy';
  static CREATE_ISSUE_PROXY = 'CreateIssueUseCaseProxy';
  static GET_ISSUES_PROXY = 'GetIssuesUseCaseProxy';
  static GET_ISSUE_STATS_PROXY = 'GetIssueStatsUseCaseProxy';
  static GET_ISSUE_PROXY = 'GetIssueUseCaseProxy';
  static GET_ISSUE_CHILDREN_PROXY = 'GetIssueChildrenUseCaseProxy';
  static UPDATE_ISSUE_PROXY = 'UpdateIssueUseCaseProxy';
  static DELETE_ISSUE_PROXY = 'DeleteIssueUseCaseProxy';
  static LINK_ISSUE_PROXY = 'LinkIssueUseCaseProxy';
  static UNLINK_ISSUE_PROXY = 'UnlinkIssueUseCaseProxy';
  static ADD_COMMENT_PROXY = 'AddCommentUseCaseProxy';
  static GET_COMMENTS_PROXY = 'GetCommentsUseCaseProxy';
  static GET_ACTIVITIES_PROXY = 'GetActivitiesUseCaseProxy';
  static CREATE_RETRO_SESSION_PROXY = 'CreateRetroSessionUseCaseProxy';
  static GET_RETRO_SESSIONS_PROXY = 'GetRetroSessionsUseCaseProxy';
  static GET_RETRO_SESSION_DETAIL_PROXY = 'GetRetroSessionDetailUseCaseProxy';
  static UPDATE_RETRO_SESSION_PROXY = 'UpdateRetroSessionUseCaseProxy';
  static CREATE_RETRO_ITEM_PROXY = 'CreateRetroItemUseCaseProxy';
  static UPDATE_RETRO_ITEM_PROXY = 'UpdateRetroItemUseCaseProxy';
  static DELETE_RETRO_ITEM_PROXY = 'DeleteRetroItemUseCaseProxy';
  static TOGGLE_RETRO_VOTE_PROXY = 'ToggleRetroVoteUseCaseProxy';
  static GET_RETRO_COMMENTS_PROXY = 'GetRetroCommentsUseCaseProxy';
  static ADD_RETRO_COMMENT_PROXY = 'AddRetroCommentUseCaseProxy';
  static register(): DynamicModule {
    return {
      module: UsecasesProxyModule,
      providers: [
        {
          provide: UsecasesProxyModule.GET_SYSTEM_CONFIG_PROXY,
          useFactory: (repo: SystemConfigSqlRepositoryImpl) =>
            new GetSystemConfigUseCase(repo),
          inject: [SystemConfigSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.UPDATE_SYSTEM_CONFIG_PROXY,
          useFactory: (repo: SystemConfigSqlRepositoryImpl) =>
            new UpdateSystemConfigUseCase(repo),
          inject: [SystemConfigSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACE_MEMBERS_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberSqlRepository,
            userRepo: UserSqlRepository,
            roleRepo: RoleSqlRepository,
            departmentRepo: DepartmentSqlRepository,
            exceptions: ExceptionsService,
          ) =>
            new GetWorkspaceMembersUseCase(
              memberRepo,
              userRepo,
              roleRepo,
              departmentRepo,
              exceptions,
            ),
          inject: [
            WorkspaceMemberSqlRepository,
            UserSqlRepository,
            RoleSqlRepository,
            DepartmentSqlRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.INVITE_WORKSPACE_MEMBER_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberSqlRepository,
            userRepo: UserSqlRepository,
            roleRepo: RoleSqlRepository,
            workspaceRepo: WorkspaceSqlRepository,
            exceptions: ExceptionsService,
          ) =>
            new InviteWorkspaceMemberUseCase(
              memberRepo,
              userRepo,
              roleRepo,
              workspaceRepo,
              exceptions,
            ),
          inject: [
            WorkspaceMemberSqlRepository,
            UserSqlRepository,
            RoleSqlRepository,
            WorkspaceSqlRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_WORKSPACE_MEMBER_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new UpdateWorkspaceMemberUseCase(memberRepo, exceptions),
          inject: [WorkspaceMemberSqlRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.DELETE_WORKSPACE_MEMBER_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new DeleteWorkspaceMemberUseCase(memberRepo, exceptions),
          inject: [WorkspaceMemberSqlRepository, ExceptionsService],
        },

        {
          provide: UsecasesProxyModule.CREATE_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectSqlRepository,
            workspaceRepo: WorkspaceSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            roleRepo: RoleSqlRepository,
            groupRepo: GroupSqlRepository,
            exceptions: ExceptionsService,
          ) =>
            new CreateProjectUseCase(
              projectRepo,
              workspaceRepo,
              memberRepo,
              roleRepo,
              groupRepo,
              exceptions,
            ),
          inject: [
            ProjectSqlRepository,
            WorkspaceSqlRepository,
            WorkspaceMemberSqlRepository,
            RoleSqlRepository,
            GroupSqlRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.GET_PROJECTS_PROXY,
          useFactory: (
            projectRepo: ProjectSqlRepository,
            workspaceRepo: WorkspaceSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            groupRepo: GroupSqlRepository,
            exceptions: ExceptionsService,
          ) =>
            new GetProjectsUseCase(
              projectRepo,
              workspaceRepo,
              memberRepo,
              groupRepo,
              exceptions,
            ),
          inject: [
            ProjectSqlRepository,
            WorkspaceSqlRepository,
            WorkspaceMemberSqlRepository,
            GroupSqlRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.GET_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new GetProjectUseCase(projectRepo, memberRepo, exceptions),
          inject: [
            ProjectSqlRepository,
            WorkspaceMemberSqlRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.UPDATE_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectSqlRepository,
            exceptions: ExceptionsService,
          ) => new UpdateProjectUseCase(projectRepo, exceptions),
          inject: [ProjectSqlRepository, ExceptionsService],
        },

        {
          provide: UsecasesProxyModule.DELETE_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectSqlRepository,
            exceptions: ExceptionsService,
          ) => new DeleteProjectUseCase(projectRepo, exceptions),
          inject: [ProjectSqlRepository, ExceptionsService],
        },

        {
          provide: UsecasesProxyModule.CREATE_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueSqlRepositoryImpl,
            workspaceConfigRepo: WorkspaceConfigSqlRepositoryImpl,
            projectRepo: ProjectSqlRepository,
            auditLogRepo: AuditLogSqlRepository,
            workspaceMemberRepo: WorkspaceMemberSqlRepository,
            notificationRepo: NotificationSqlRepository,
            systemConfigRepo: SystemConfigSqlRepositoryImpl,
          ) =>
            new CreateIssueUseCase(
              issueRepo,
              workspaceConfigRepo,
              projectRepo,
              auditLogRepo,
              workspaceMemberRepo,
              notificationRepo,
              systemConfigRepo,
            ),
          inject: [
            IssueSqlRepositoryImpl,
            WorkspaceConfigSqlRepositoryImpl,
            ProjectSqlRepository,
            AuditLogSqlRepository,
            WorkspaceMemberSqlRepository,
            NotificationSqlRepository,
            SystemConfigSqlRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUES_PROXY,
          useFactory: (issueRepo: IssueSqlRepositoryImpl) =>
            new GetIssuesUseCase(issueRepo),
          inject: [IssueSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUE_STATS_PROXY,
          useFactory: (issueRepo: IssueSqlRepositoryImpl) =>
            new GetIssueStatsUseCase(issueRepo),
          inject: [IssueSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUE_PROXY,
          useFactory: (issueRepo: IssueSqlRepositoryImpl) =>
            new GetIssueUseCase(issueRepo),
          inject: [IssueSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUE_CHILDREN_PROXY,
          useFactory: (issueRepo: IssueSqlRepositoryImpl) =>
            new GetIssueChildrenUseCase(issueRepo),
          inject: [IssueSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.UPDATE_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueSqlRepositoryImpl,
            auditLogRepo: AuditLogSqlRepository,
            workspaceMemberRepo: WorkspaceMemberSqlRepository,
            projectRepo: ProjectSqlRepository,
            notificationRepo: NotificationSqlRepository,
          ) =>
            new UpdateIssueUseCase(
              issueRepo,
              auditLogRepo,
              workspaceMemberRepo,
              projectRepo,
              notificationRepo,
            ),
          inject: [
            IssueSqlRepositoryImpl,
            AuditLogSqlRepository,
            WorkspaceMemberSqlRepository,
            ProjectSqlRepository,
            NotificationSqlRepository,
          ],
        },
        {
          provide: UsecasesProxyModule.DELETE_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueSqlRepositoryImpl,
            auditLogRepo: AuditLogSqlRepository,
          ) => new DeleteIssueUseCase(issueRepo, auditLogRepo),
          inject: [IssueSqlRepositoryImpl, AuditLogSqlRepository],
        },
        {
          provide: UsecasesProxyModule.LINK_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueSqlRepositoryImpl,
            auditLogRepo: AuditLogSqlRepository,
          ) => new LinkIssueUseCase(issueRepo, auditLogRepo),
          inject: [IssueSqlRepositoryImpl, AuditLogSqlRepository],
        },
        {
          provide: UsecasesProxyModule.UNLINK_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueSqlRepositoryImpl,
            auditLogRepo: AuditLogSqlRepository,
          ) => new UnlinkIssueUseCase(issueRepo, auditLogRepo),
          inject: [IssueSqlRepositoryImpl, AuditLogSqlRepository],
        },
        {
          provide: UsecasesProxyModule.ADD_COMMENT_PROXY,
          useFactory: (
            commentRepo: CommentSqlRepository,
            issueRepo: IssueSqlRepositoryImpl,
          ) => new AddCommentUseCases(commentRepo, issueRepo),
          inject: [CommentSqlRepository, IssueSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_COMMENTS_PROXY,
          useFactory: (
            commentRepo: CommentSqlRepository,
            issueRepo: IssueSqlRepositoryImpl,
          ) => new GetCommentsUseCases(commentRepo, issueRepo),
          inject: [CommentSqlRepository, IssueSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ACTIVITIES_PROXY,
          useFactory: (
            auditLogRepo: AuditLogSqlRepository,
            issueRepo: IssueSqlRepositoryImpl,
          ) => new GetActivitiesUseCases(auditLogRepo, issueRepo),
          inject: [AuditLogSqlRepository, IssueSqlRepositoryImpl],
        },

        {
          provide: UsecasesProxyModule.CREATE_RETRO_SESSION_PROXY,
          useFactory: (
            sessionRepo: RetroSessionSqlRepositoryImpl,
            projectRepo: ProjectSqlRepository,
          ) => new CreateRetroSessionUseCase(sessionRepo, projectRepo),
          inject: [RetroSessionSqlRepositoryImpl, ProjectSqlRepository],
        },
        {
          provide: UsecasesProxyModule.GET_RETRO_SESSIONS_PROXY,
          useFactory: (sessionRepo: RetroSessionSqlRepositoryImpl) =>
            new GetRetroSessionsUseCase(sessionRepo),
          inject: [RetroSessionSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_RETRO_SESSION_DETAIL_PROXY,
          useFactory: (
            sessionRepo: RetroSessionSqlRepositoryImpl,
            itemRepo: RetroItemSqlRepositoryImpl,
            voteRepo: RetroVoteSqlRepositoryImpl,
          ) =>
            new GetRetroSessionDetailUseCase(sessionRepo, itemRepo, voteRepo),
          inject: [
            RetroSessionSqlRepositoryImpl,
            RetroItemSqlRepositoryImpl,
            RetroVoteSqlRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_RETRO_SESSION_PROXY,
          useFactory: (sessionRepo: RetroSessionSqlRepositoryImpl) =>
            new UpdateRetroSessionUseCase(sessionRepo),
          inject: [RetroSessionSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.CREATE_RETRO_ITEM_PROXY,
          useFactory: (
            itemRepo: RetroItemSqlRepositoryImpl,
            sessionRepo: RetroSessionSqlRepositoryImpl,
          ) => new CreateRetroItemUseCase(itemRepo, sessionRepo),
          inject: [RetroItemSqlRepositoryImpl, RetroSessionSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.UPDATE_RETRO_ITEM_PROXY,
          useFactory: (itemRepo: RetroItemSqlRepositoryImpl) =>
            new UpdateRetroItemUseCase(itemRepo),
          inject: [RetroItemSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.DELETE_RETRO_ITEM_PROXY,
          useFactory: (itemRepo: RetroItemSqlRepositoryImpl) =>
            new DeleteRetroItemUseCase(itemRepo),
          inject: [RetroItemSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.TOGGLE_RETRO_VOTE_PROXY,
          useFactory: (
            itemRepo: RetroItemSqlRepositoryImpl,
            voteRepo: RetroVoteSqlRepositoryImpl,
          ) => new ToggleRetroVoteUseCase(itemRepo, voteRepo),
          inject: [RetroItemSqlRepositoryImpl, RetroVoteSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_RETRO_COMMENTS_PROXY,
          useFactory: (commentRepo: RetroCommentSqlRepositoryImpl) =>
            new GetRetroCommentsUseCase(commentRepo),
          inject: [RetroCommentSqlRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.ADD_RETRO_COMMENT_PROXY,
          useFactory: (
            commentRepo: RetroCommentSqlRepositoryImpl,
            itemRepo: RetroItemSqlRepositoryImpl,
          ) => new AddRetroCommentUseCase(commentRepo, itemRepo),
          inject: [RetroCommentSqlRepositoryImpl, RetroItemSqlRepositoryImpl],
        },

        {
          provide: UsecasesProxyModule.CREATE_ROLE_PROXY,
          useFactory: (
            roleRepo: RoleSqlRepository,
            wsRepo: WorkspaceSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new CreateRoleUseCase(roleRepo, wsRepo, memberRepo, exceptions),
          inject: [
            RoleSqlRepository,
            WorkspaceSqlRepository,
            WorkspaceMemberSqlRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.GET_ROLES_PROXY,
          useFactory: (
            roleRepo: RoleSqlRepository,
            wsRepo: WorkspaceSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new GetRolesUseCase(roleRepo, wsRepo, memberRepo, exceptions),
          inject: [
            RoleSqlRepository,
            WorkspaceSqlRepository,
            WorkspaceMemberSqlRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_ROLE_PROXY,
          useFactory: (
            roleRepo: RoleSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new UpdateRoleUseCase(roleRepo, memberRepo, exceptions),
          inject: [
            RoleSqlRepository,
            WorkspaceMemberSqlRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.DELETE_ROLE_PROXY,
          useFactory: (
            roleRepo: RoleSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
          ) => new DeleteRoleUseCase(roleRepo, memberRepo, exceptions),
          inject: [
            RoleSqlRepository,
            WorkspaceMemberSqlRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.DELETE_WORKSPACE_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceSqlRepository,
            exceptionsService: ExceptionsService,
          ) => new DeleteWorkspaceUseCase(workspaceRepo, exceptionsService),
          inject: [WorkspaceSqlRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.UPLOAD_IMAGE_PROXY,
          useFactory: (
            uploadService: CloudinaryService,
            mediaRepo: MediaSqlRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new UploadImageUseCase(uploadService, mediaRepo, exceptionsService),
          inject: [CloudinaryService, MediaSqlRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.DELETE_IMAGE_PROXY,
          useFactory: (
            uploadService: CloudinaryService,
            mediaRepo: MediaSqlRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new DeleteImageUseCase(uploadService, mediaRepo, exceptionsService),
          inject: [CloudinaryService, MediaSqlRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.CLEANUP_ORPHANED_MEDIA_PROXY,
          useFactory: (
            uploadService: CloudinaryService,
            mediaRepo: MediaSqlRepository,
          ) => new CleanupOrphanedMediaUseCase(uploadService, mediaRepo),
          inject: [CloudinaryService, MediaSqlRepository],
        },
        {
          provide: UsecasesProxyModule.CREATE_WORKSPACE_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceSqlRepository,
            exceptionsService: ExceptionsService,
            mediaRepo: MediaSqlRepository,
            roleRepo: RoleSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            workspaceConfigRepo: WorkspaceConfigSqlRepositoryImpl,
            systemConfigRepo: SystemConfigSqlRepositoryImpl,
          ) =>
            new CreateWorkspaceUseCase(
              workspaceRepo,
              exceptionsService,
              mediaRepo,
              roleRepo,
              memberRepo,
              workspaceConfigRepo,
              systemConfigRepo,
            ),
          inject: [
            WorkspaceSqlRepository,
            ExceptionsService,
            MediaSqlRepository,
            RoleSqlRepository,
            WorkspaceMemberSqlRepository,
            WorkspaceConfigSqlRepositoryImpl,
            SystemConfigSqlRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACES_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
          ) => new GetWorkspacesUseCase(workspaceRepo, memberRepo),
          inject: [WorkspaceSqlRepository, WorkspaceMemberSqlRepository],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACE_CONFIG_PROXY,
          useFactory: (
            workspaceConfigRepo: WorkspaceConfigSqlRepositoryImpl,
            workspaceMemberRepo: WorkspaceMemberSqlRepository,
            exceptions: ExceptionsService,
            systemConfigRepo: SystemConfigSqlRepositoryImpl,
          ) =>
            new GetWorkspaceConfigUseCase(
              workspaceConfigRepo,
              workspaceMemberRepo,
              exceptions,
              systemConfigRepo,
            ),
          inject: [
            WorkspaceConfigSqlRepositoryImpl,
            WorkspaceMemberSqlRepository,
            ExceptionsService,
            SystemConfigSqlRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_WORKSPACE_CONFIG_PROXY,
          useFactory: (
            workspaceConfigRepo: WorkspaceConfigSqlRepositoryImpl,
            exceptionsService: ExceptionsService,
          ) =>
            new UpdateWorkspaceConfigUseCase(
              workspaceConfigRepo,
              exceptionsService,
            ),
          inject: [WorkspaceConfigSqlRepositoryImpl, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.CREATE_TEAM_PROXY,
          useFactory: (
            teamRepo: TeamSqlRepository,
            workspaceRepo: WorkspaceSqlRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new CreateTeamUseCase(teamRepo, workspaceRepo, exceptionsService),
          inject: [
            TeamSqlRepository,
            WorkspaceSqlRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.ASSIGN_USER_TO_TEAM_PROXY,
          useFactory: (
            teamRepo: TeamSqlRepository,
            userRepo: UserSqlRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new AssignUserToTeamUseCase(teamRepo, userRepo, exceptionsService),
          inject: [TeamSqlRepository, UserSqlRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.DELETE_TEAM_PROXY,
          useFactory: (
            teamRepo: TeamSqlRepository,
            userRepo: UserSqlRepository,
          ) => new DeleteTeamUseCase(teamRepo, userRepo),
          inject: [TeamSqlRepository, UserSqlRepository],
        },

        {
          inject: [
            UserSqlRepository,
            BcryptService,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.LOGIN_USECASES_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            bcrypt: BcryptService,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
          ) => new LoginUseCases(userRepo, bcrypt, jwt, config, exceptions),
        },
        {
          inject: [
            UserSqlRepository,
            OtpSqlRepository,
            BcryptService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.SIGNUP_USECASES_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            otpRepo: OtpSqlRepository,
            bcrypt: BcryptService,
            exceptions: ExceptionsService,
          ) => new SignupUseCases(userRepo, otpRepo, bcrypt, exceptions),
        },
        {
          inject: [UserSqlRepository, OtpSqlRepository],
          provide: UsecasesProxyModule.REQUEST_PASSWORD_RESET_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            otpRepo: OtpSqlRepository,
          ) => new ForgotPasswordUseCases(userRepo, otpRepo),
        },
        {
          inject: [
            UserSqlRepository,
            OtpSqlRepository,
            ExceptionsService,
            BcryptService,
          ],
          provide: UsecasesProxyModule.RESET_PASSWORD_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            otpRepo: OtpSqlRepository,
            exceptions: ExceptionsService,
            bcrypt: BcryptService,
          ) => new ResetPasswordUseCases(userRepo, otpRepo, exceptions, bcrypt),
        },
        {
          inject: [UserSqlRepository, OtpSqlRepository, ExceptionsService],
          provide: UsecasesProxyModule.VERIFY_SIGNUP_OTP_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            otpRepo: OtpSqlRepository,
            exceptions: ExceptionsService,
          ) => new VerifyEmailUseCases(userRepo, otpRepo, exceptions),
        },
        {
          inject: [
            TokenBlacklistSqlRepository,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.LOGOUT_PROXY,
          useFactory: (
            blacklistRepo: TokenBlacklistSqlRepository,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
          ) => new LogoutUseCases(blacklistRepo, exceptions),
        },
        {
          inject: [
            UserSqlRepository,
            TokenBlacklistSqlRepository,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.REFRESH_TOKEN_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            blacklistRepo: TokenBlacklistSqlRepository,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
          ) =>
            new RefreshTokenUseCases(
              userRepo,
              blacklistRepo,
              jwt,
              config,
              exceptions,
            ),
        },
        {
          inject: [UserSqlRepository, ExceptionsService],
          provide: UsecasesProxyModule.GET_CURRENT_USER_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            exceptions: ExceptionsService,
          ) => new GetCurrentUserUseCases(userRepo, exceptions),
        },
        {
          inject: [UserSqlRepository, OtpSqlRepository, ExceptionsService],
          provide: UsecasesProxyModule.RESEND_SIGNUP_OTP_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            otpRepo: OtpSqlRepository,
            exceptions: ExceptionsService,
          ) => new ResendSignupOtpUseCases(userRepo, otpRepo, exceptions),
        },
        {
          inject: [UserSqlRepository, ExceptionsService],
          provide: UsecasesProxyModule.REGISTER_FCM_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            exceptions: ExceptionsService,
          ) => new RegisterFcmUseCases(userRepo, exceptions),
        },
        {
          inject: [UserSqlRepository, ExceptionsService],
          provide: UsecasesProxyModule.DELETE_ACCOUNT_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            exceptions: ExceptionsService,
          ) => new DeleteAccountUseCases(userRepo, exceptions),
        },
        {
          inject: [UserSqlRepository, ExceptionsService],
          provide: UsecasesProxyModule.UPDATE_PROFILE_PROXY,
          useFactory: (
            userRepo: UserSqlRepository,
            exceptions: ExceptionsService,
          ) => new UpdateProfileUseCases(userRepo, exceptions),
        },
        {
          provide: UsecasesProxyModule.UPDATE_WORKSPACE_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceSqlRepository,
            exceptionsService: ExceptionsService,
          ) => new UpdateWorkspaceUseCase(workspaceRepo, exceptionsService),
          inject: [WorkspaceSqlRepository, ExceptionsService],
        },
        {
          inject: [SprintSqlRepository],
          provide: UsecasesProxyModule.START_SPRINT_PROXY,
          useFactory: (sprintRepository: SprintSqlRepository) =>
            new StartSprintUseCase(sprintRepository),
        },
        {
          inject: [NotificationSqlRepository],
          provide: UsecasesProxyModule.GET_NOTIFICATIONS_PROXY,
          useFactory: (notificationRepo: NotificationSqlRepository) =>
            new GetNotificationsUseCase(notificationRepo),
        },
        {
          inject: [NotificationSqlRepository],
          provide: UsecasesProxyModule.MARK_NOTIFICATION_READ_PROXY,
          useFactory: (notificationRepo: NotificationSqlRepository) =>
            new MarkNotificationReadUseCase(notificationRepo),
        },
        {
          inject: [GroupSqlRepository],
          provide: UsecasesProxyModule.CREATE_GROUP_PROXY,
          useFactory: (groupRepo: GroupSqlRepository) =>
            new CreateGroupUseCase(groupRepo),
        },
        {
          inject: [
            GroupSqlRepository,
            WorkspaceMemberSqlRepository,
            RoleSqlRepository,
            GroupMemberSqlRepository,
          ],
          provide: UsecasesProxyModule.GET_GROUPS_PROXY,
          useFactory: (
            groupRepo: GroupSqlRepository,
            memberRepo: WorkspaceMemberSqlRepository,
            roleRepo: RoleSqlRepository,
            groupMemberRepo: GroupMemberSqlRepository,
          ) =>
            new GetGroupsUseCase(
              groupRepo,
              memberRepo,
              roleRepo,
              groupMemberRepo,
            ),
        },
        {
          inject: [GroupSqlRepository],
          provide: UsecasesProxyModule.GET_GROUP_PROXY,
          useFactory: (groupRepo: GroupSqlRepository) =>
            new GetGroupUseCase(groupRepo),
        },
        {
          inject: [GroupSqlRepository],
          provide: UsecasesProxyModule.UPDATE_GROUP_PROXY,
          useFactory: (groupRepo: GroupSqlRepository) =>
            new UpdateGroupUseCase(groupRepo),
        },
        {
          inject: [GroupSqlRepository],
          provide: UsecasesProxyModule.DELETE_GROUP_PROXY,
          useFactory: (groupRepo: GroupSqlRepository) =>
            new DeleteGroupUseCase(groupRepo),
        },
        {
          inject: [DepartmentSqlRepository],
          provide: UsecasesProxyModule.CREATE_DEPARTMENT_PROXY,
          useFactory: (departmentRepo: DepartmentSqlRepository) =>
            new CreateDepartmentUseCase(departmentRepo),
        },
        {
          inject: [DepartmentSqlRepository],
          provide: UsecasesProxyModule.GET_DEPARTMENTS_PROXY,
          useFactory: (departmentRepo: DepartmentSqlRepository) =>
            new GetDepartmentsUseCase(departmentRepo),
        },
        {
          inject: [DepartmentSqlRepository],
          provide: UsecasesProxyModule.UPDATE_DEPARTMENT_PROXY,
          useFactory: (departmentRepo: DepartmentSqlRepository) =>
            new UpdateDepartmentUseCase(departmentRepo),
        },
        {
          inject: [DepartmentSqlRepository],
          provide: UsecasesProxyModule.DELETE_DEPARTMENT_PROXY,
          useFactory: (departmentRepo: DepartmentSqlRepository) =>
            new DeleteDepartmentUseCase(departmentRepo),
        },
        {
          inject: [EmploymentTypeSqlRepository],
          provide: UsecasesProxyModule.CREATE_EMPLOYMENT_TYPE_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeSqlRepository) =>
            new CreateEmploymentTypeUseCase(employmentTypeRepository),
        },
        {
          inject: [EmploymentTypeSqlRepository],
          provide: UsecasesProxyModule.GET_EMPLOYMENT_TYPES_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeSqlRepository) =>
            new GetEmploymentTypesUseCase(employmentTypeRepository),
        },
        {
          inject: [EmploymentTypeSqlRepository],
          provide: UsecasesProxyModule.UPDATE_EMPLOYMENT_TYPE_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeSqlRepository) =>
            new UpdateEmploymentTypeUseCase(employmentTypeRepository),
        },
        {
          inject: [EmploymentTypeSqlRepository],
          provide: UsecasesProxyModule.DELETE_EMPLOYMENT_TYPE_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeSqlRepository) =>
            new DeleteEmploymentTypeUseCase(employmentTypeRepository),
        },
      ],
      exports: [
        UsecasesProxyModule.GET_WORKSPACE_MEMBERS_PROXY,
        UsecasesProxyModule.INVITE_WORKSPACE_MEMBER_PROXY,
        UsecasesProxyModule.CREATE_PROJECT_PROXY,
        UsecasesProxyModule.GET_PROJECTS_PROXY,
        UsecasesProxyModule.GET_PROJECT_PROXY,
        UsecasesProxyModule.UPDATE_PROJECT_PROXY,
        UsecasesProxyModule.DELETE_PROJECT_PROXY,
        UsecasesProxyModule.GET_SYSTEM_CONFIG_PROXY,
        UsecasesProxyModule.UPDATE_SYSTEM_CONFIG_PROXY,
        UsecasesProxyModule.CREATE_GROUP_PROXY,
        UsecasesProxyModule.GET_GROUPS_PROXY,
        UsecasesProxyModule.GET_GROUP_PROXY,
        UsecasesProxyModule.UPDATE_GROUP_PROXY,
        UsecasesProxyModule.DELETE_GROUP_PROXY,
        UsecasesProxyModule.CREATE_DEPARTMENT_PROXY,
        UsecasesProxyModule.GET_DEPARTMENTS_PROXY,
        UsecasesProxyModule.UPDATE_DEPARTMENT_PROXY,
        UsecasesProxyModule.DELETE_DEPARTMENT_PROXY,
        UsecasesProxyModule.CREATE_EMPLOYMENT_TYPE_PROXY,
        UsecasesProxyModule.GET_EMPLOYMENT_TYPES_PROXY,
        UsecasesProxyModule.UPDATE_EMPLOYMENT_TYPE_PROXY,
        UsecasesProxyModule.DELETE_EMPLOYMENT_TYPE_PROXY,
        UsecasesProxyModule.START_SPRINT_PROXY,
        UsecasesProxyModule.GET_NOTIFICATIONS_PROXY,
        UsecasesProxyModule.MARK_NOTIFICATION_READ_PROXY,
        UsecasesProxyModule.CREATE_ISSUE_PROXY,
        UsecasesProxyModule.GET_ISSUES_PROXY,
        UsecasesProxyModule.GET_ISSUE_STATS_PROXY,
        UsecasesProxyModule.GET_ISSUE_PROXY,
        UsecasesProxyModule.GET_ISSUE_CHILDREN_PROXY,
        UsecasesProxyModule.UPDATE_ISSUE_PROXY,
        UsecasesProxyModule.DELETE_ISSUE_PROXY,
        UsecasesProxyModule.LINK_ISSUE_PROXY,
        UsecasesProxyModule.UNLINK_ISSUE_PROXY,
        UsecasesProxyModule.ADD_COMMENT_PROXY,
        UsecasesProxyModule.GET_COMMENTS_PROXY,
        UsecasesProxyModule.GET_ACTIVITIES_PROXY,

        UsecasesProxyModule.CREATE_ROLE_PROXY,
        UsecasesProxyModule.GET_ROLES_PROXY,
        UsecasesProxyModule.UPDATE_ROLE_PROXY,
        UsecasesProxyModule.DELETE_ROLE_PROXY,

        UsecasesProxyModule.LOGIN_USECASES_PROXY,
        UsecasesProxyModule.SIGNUP_USECASES_PROXY,
        UsecasesProxyModule.REQUEST_PASSWORD_RESET_PROXY,
        UsecasesProxyModule.RESET_PASSWORD_PROXY,
        UsecasesProxyModule.LOGOUT_PROXY,
        UsecasesProxyModule.REFRESH_TOKEN_PROXY,
        UsecasesProxyModule.VERIFY_SIGNUP_OTP_PROXY,
        UsecasesProxyModule.GET_CURRENT_USER_PROXY,
        UsecasesProxyModule.RESEND_SIGNUP_OTP_PROXY,
        UsecasesProxyModule.REGISTER_FCM_PROXY,
        UsecasesProxyModule.DELETE_ACCOUNT_PROXY,
        UsecasesProxyModule.UPDATE_PROFILE_PROXY,
        UsecasesProxyModule.UPLOAD_IMAGE_PROXY,
        UsecasesProxyModule.DELETE_IMAGE_PROXY,
        UsecasesProxyModule.CLEANUP_ORPHANED_MEDIA_PROXY,
        UsecasesProxyModule.CREATE_WORKSPACE_PROXY,
        UsecasesProxyModule.DELETE_WORKSPACE_PROXY,
        UsecasesProxyModule.UPDATE_WORKSPACE_PROXY,
        UsecasesProxyModule.GET_WORKSPACES_PROXY,
        UsecasesProxyModule.GET_WORKSPACE_MEMBERS_PROXY,
        UsecasesProxyModule.INVITE_WORKSPACE_MEMBER_PROXY,
        UsecasesProxyModule.UPDATE_WORKSPACE_MEMBER_PROXY,
        UsecasesProxyModule.DELETE_WORKSPACE_MEMBER_PROXY,
        UsecasesProxyModule.GET_WORKSPACE_CONFIG_PROXY,
        UsecasesProxyModule.UPDATE_WORKSPACE_CONFIG_PROXY,
        UsecasesProxyModule.CREATE_TEAM_PROXY,
        UsecasesProxyModule.ASSIGN_USER_TO_TEAM_PROXY,
        UsecasesProxyModule.DELETE_TEAM_PROXY,
        UsecasesProxyModule.CREATE_RETRO_SESSION_PROXY,
        UsecasesProxyModule.GET_RETRO_SESSIONS_PROXY,
        UsecasesProxyModule.GET_RETRO_SESSION_DETAIL_PROXY,
        UsecasesProxyModule.UPDATE_RETRO_SESSION_PROXY,
        UsecasesProxyModule.CREATE_RETRO_ITEM_PROXY,
        UsecasesProxyModule.UPDATE_RETRO_ITEM_PROXY,
        UsecasesProxyModule.DELETE_RETRO_ITEM_PROXY,
        UsecasesProxyModule.TOGGLE_RETRO_VOTE_PROXY,
        UsecasesProxyModule.GET_RETRO_COMMENTS_PROXY,
        UsecasesProxyModule.ADD_RETRO_COMMENT_PROXY,
      ],
    };
  }
}
