import { DynamicModule, Module } from '@nestjs/common';

import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';
import { EnvironmentConfigService } from '@/infrastructure/config/environment-config/environment-config.service';
import { ExceptionsModule } from '@/infrastructure/exceptions/exceptions.module';
import { ExceptionsService } from '@/infrastructure/exceptions/exceptions.service';
import { AuditLogRepository } from '@/infrastructure/repositories/audit-log/audit-log.repository';
import { CommentRepository } from '@/infrastructure/repositories/comment/comment.repository';
import { DepartmentRepository } from '@/infrastructure/repositories/department/department.repository';
import { EmploymentTypeRepository } from '@/infrastructure/repositories/employmentType/employmentType.repository';
import { GroupMemberRepository } from '@/infrastructure/repositories/group-member/group-member.repository';
import { GroupRepository } from '@/infrastructure/repositories/group/group.repository';
import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { MediaRepository } from '@/infrastructure/repositories/media/media.repository';
import { NotificationRepository } from '@/infrastructure/repositories/notification/notification.repository';
import { OtpRepository } from '@/infrastructure/repositories/otp/otp.repository';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { ProjectRepository } from '@/infrastructure/repositories/project/project.repository';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';
import { RetroCommentRepositoryImpl } from '@/infrastructure/repositories/retro-comment/retro-comment.repository';
import { RetroItemRepositoryImpl } from '@/infrastructure/repositories/retro-item/retro-item.repository';
import { RetroSessionRepositoryImpl } from '@/infrastructure/repositories/retro-session/retro-session.repository';
import { RetroVoteRepositoryImpl } from '@/infrastructure/repositories/retro-vote/retro-vote.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { SprintRepository } from '@/infrastructure/repositories/sprint/sprint.repository';
import { SystemConfigRepositoryImpl } from '@/infrastructure/repositories/system-config/system-config.repository';
import { TeamRepository } from '@/infrastructure/repositories/team/team.repository';
import { TokenBlacklistRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist.repository';
import { UserRepository } from '@/infrastructure/repositories/user/user.repository';
import { WorkspaceConfigRepositoryImpl } from '@/infrastructure/repositories/workspace-config/workspace-config.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';
import { WorkspaceRepository } from '@/infrastructure/repositories/workspace/workspace.repository';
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
          useFactory: (repo: SystemConfigRepositoryImpl) =>
            new GetSystemConfigUseCase(repo),
          inject: [SystemConfigRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.UPDATE_SYSTEM_CONFIG_PROXY,
          useFactory: (repo: SystemConfigRepositoryImpl) =>
            new UpdateSystemConfigUseCase(repo),
          inject: [SystemConfigRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACE_MEMBERS_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberRepository,
            userRepo: UserRepository,
            roleRepo: RoleRepository,
            departmentRepo: DepartmentRepository,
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
            WorkspaceMemberRepository,
            UserRepository,
            RoleRepository,
            DepartmentRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.INVITE_WORKSPACE_MEMBER_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberRepository,
            userRepo: UserRepository,
            roleRepo: RoleRepository,
            workspaceRepo: WorkspaceRepository,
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
            WorkspaceMemberRepository,
            UserRepository,
            RoleRepository,
            WorkspaceRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_WORKSPACE_MEMBER_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new UpdateWorkspaceMemberUseCase(memberRepo, exceptions),
          inject: [WorkspaceMemberRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.DELETE_WORKSPACE_MEMBER_PROXY,
          useFactory: (
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new DeleteWorkspaceMemberUseCase(memberRepo, exceptions),
          inject: [WorkspaceMemberRepository, ExceptionsService],
        },

        {
          provide: UsecasesProxyModule.CREATE_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectRepository,
            workspaceRepo: WorkspaceRepository,
            memberRepo: WorkspaceMemberRepository,
            roleRepo: RoleRepository,
            groupRepo: GroupRepository,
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
            ProjectRepository,
            WorkspaceRepository,
            WorkspaceMemberRepository,
            RoleRepository,
            GroupRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.GET_PROJECTS_PROXY,
          useFactory: (
            projectRepo: ProjectRepository,
            workspaceRepo: WorkspaceRepository,
            memberRepo: WorkspaceMemberRepository,
            groupRepo: GroupRepository,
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
            ProjectRepository,
            WorkspaceRepository,
            WorkspaceMemberRepository,
            GroupRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.GET_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectRepository,
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new GetProjectUseCase(projectRepo, memberRepo, exceptions),
          inject: [
            ProjectRepository,
            WorkspaceMemberRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.UPDATE_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectRepository,
            exceptions: ExceptionsService,
          ) => new UpdateProjectUseCase(projectRepo, exceptions),
          inject: [ProjectRepository, ExceptionsService],
        },

        {
          provide: UsecasesProxyModule.DELETE_PROJECT_PROXY,
          useFactory: (
            projectRepo: ProjectRepository,
            exceptions: ExceptionsService,
          ) => new DeleteProjectUseCase(projectRepo, exceptions),
          inject: [ProjectRepository, ExceptionsService],
        },

        {
          provide: UsecasesProxyModule.CREATE_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueRepositoryImpl,
            workspaceConfigRepo: WorkspaceConfigRepositoryImpl,
            projectRepo: ProjectRepository,
            auditLogRepo: AuditLogRepository,
            workspaceMemberRepo: WorkspaceMemberRepository,
            notificationRepo: NotificationRepository,
            systemConfigRepo: SystemConfigRepositoryImpl,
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
            IssueRepositoryImpl,
            WorkspaceConfigRepositoryImpl,
            ProjectRepository,
            AuditLogRepository,
            WorkspaceMemberRepository,
            NotificationRepository,
            SystemConfigRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUES_PROXY,
          useFactory: (issueRepo: IssueRepositoryImpl) =>
            new GetIssuesUseCase(issueRepo),
          inject: [IssueRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUE_STATS_PROXY,
          useFactory: (issueRepo: IssueRepositoryImpl) =>
            new GetIssueStatsUseCase(issueRepo),
          inject: [IssueRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUE_PROXY,
          useFactory: (issueRepo: IssueRepositoryImpl) =>
            new GetIssueUseCase(issueRepo),
          inject: [IssueRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ISSUE_CHILDREN_PROXY,
          useFactory: (issueRepo: IssueRepositoryImpl) =>
            new GetIssueChildrenUseCase(issueRepo),
          inject: [IssueRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.UPDATE_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueRepositoryImpl,
            auditLogRepo: AuditLogRepository,
            workspaceMemberRepo: WorkspaceMemberRepository,
            projectRepo: ProjectRepository,
            notificationRepo: NotificationRepository,
          ) =>
            new UpdateIssueUseCase(
              issueRepo,
              auditLogRepo,
              workspaceMemberRepo,
              projectRepo,
              notificationRepo,
            ),
          inject: [
            IssueRepositoryImpl,
            AuditLogRepository,
            WorkspaceMemberRepository,
            ProjectRepository,
            NotificationRepository,
          ],
        },
        {
          provide: UsecasesProxyModule.DELETE_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueRepositoryImpl,
            auditLogRepo: AuditLogRepository,
          ) => new DeleteIssueUseCase(issueRepo, auditLogRepo),
          inject: [IssueRepositoryImpl, AuditLogRepository],
        },
        {
          provide: UsecasesProxyModule.LINK_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueRepositoryImpl,
            auditLogRepo: AuditLogRepository,
          ) => new LinkIssueUseCase(issueRepo, auditLogRepo),
          inject: [IssueRepositoryImpl, AuditLogRepository],
        },
        {
          provide: UsecasesProxyModule.UNLINK_ISSUE_PROXY,
          useFactory: (
            issueRepo: IssueRepositoryImpl,
            auditLogRepo: AuditLogRepository,
          ) => new UnlinkIssueUseCase(issueRepo, auditLogRepo),
          inject: [IssueRepositoryImpl, AuditLogRepository],
        },
        {
          provide: UsecasesProxyModule.ADD_COMMENT_PROXY,
          useFactory: (
            commentRepo: CommentRepository,
            issueRepo: IssueRepositoryImpl,
          ) => new AddCommentUseCases(commentRepo, issueRepo),
          inject: [CommentRepository, IssueRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_COMMENTS_PROXY,
          useFactory: (
            commentRepo: CommentRepository,
            issueRepo: IssueRepositoryImpl,
          ) => new GetCommentsUseCases(commentRepo, issueRepo),
          inject: [CommentRepository, IssueRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_ACTIVITIES_PROXY,
          useFactory: (
            auditLogRepo: AuditLogRepository,
            issueRepo: IssueRepositoryImpl,
          ) => new GetActivitiesUseCases(auditLogRepo, issueRepo),
          inject: [AuditLogRepository, IssueRepositoryImpl],
        },

        {
          provide: UsecasesProxyModule.CREATE_RETRO_SESSION_PROXY,
          useFactory: (
            sessionRepo: RetroSessionRepositoryImpl,
            projectRepo: ProjectRepository,
          ) => new CreateRetroSessionUseCase(sessionRepo, projectRepo),
          inject: [RetroSessionRepositoryImpl, ProjectRepository],
        },
        {
          provide: UsecasesProxyModule.GET_RETRO_SESSIONS_PROXY,
          useFactory: (sessionRepo: RetroSessionRepositoryImpl) =>
            new GetRetroSessionsUseCase(sessionRepo),
          inject: [RetroSessionRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_RETRO_SESSION_DETAIL_PROXY,
          useFactory: (
            sessionRepo: RetroSessionRepositoryImpl,
            itemRepo: RetroItemRepositoryImpl,
            voteRepo: RetroVoteRepositoryImpl,
          ) =>
            new GetRetroSessionDetailUseCase(sessionRepo, itemRepo, voteRepo),
          inject: [
            RetroSessionRepositoryImpl,
            RetroItemRepositoryImpl,
            RetroVoteRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_RETRO_SESSION_PROXY,
          useFactory: (sessionRepo: RetroSessionRepositoryImpl) =>
            new UpdateRetroSessionUseCase(sessionRepo),
          inject: [RetroSessionRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.CREATE_RETRO_ITEM_PROXY,
          useFactory: (
            itemRepo: RetroItemRepositoryImpl,
            sessionRepo: RetroSessionRepositoryImpl,
          ) => new CreateRetroItemUseCase(itemRepo, sessionRepo),
          inject: [RetroItemRepositoryImpl, RetroSessionRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.UPDATE_RETRO_ITEM_PROXY,
          useFactory: (itemRepo: RetroItemRepositoryImpl) =>
            new UpdateRetroItemUseCase(itemRepo),
          inject: [RetroItemRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.DELETE_RETRO_ITEM_PROXY,
          useFactory: (itemRepo: RetroItemRepositoryImpl) =>
            new DeleteRetroItemUseCase(itemRepo),
          inject: [RetroItemRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.TOGGLE_RETRO_VOTE_PROXY,
          useFactory: (
            itemRepo: RetroItemRepositoryImpl,
            voteRepo: RetroVoteRepositoryImpl,
          ) => new ToggleRetroVoteUseCase(itemRepo, voteRepo),
          inject: [RetroItemRepositoryImpl, RetroVoteRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.GET_RETRO_COMMENTS_PROXY,
          useFactory: (commentRepo: RetroCommentRepositoryImpl) =>
            new GetRetroCommentsUseCase(commentRepo),
          inject: [RetroCommentRepositoryImpl],
        },
        {
          provide: UsecasesProxyModule.ADD_RETRO_COMMENT_PROXY,
          useFactory: (
            commentRepo: RetroCommentRepositoryImpl,
            itemRepo: RetroItemRepositoryImpl,
          ) => new AddRetroCommentUseCase(commentRepo, itemRepo),
          inject: [RetroCommentRepositoryImpl, RetroItemRepositoryImpl],
        },

        {
          provide: UsecasesProxyModule.CREATE_ROLE_PROXY,
          useFactory: (
            roleRepo: RoleRepository,
            wsRepo: WorkspaceRepository,
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new CreateRoleUseCase(roleRepo, wsRepo, memberRepo, exceptions),
          inject: [
            RoleRepository,
            WorkspaceRepository,
            WorkspaceMemberRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.GET_ROLES_PROXY,
          useFactory: (
            roleRepo: RoleRepository,
            wsRepo: WorkspaceRepository,
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new GetRolesUseCase(roleRepo, wsRepo, memberRepo, exceptions),
          inject: [
            RoleRepository,
            WorkspaceRepository,
            WorkspaceMemberRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_ROLE_PROXY,
          useFactory: (
            roleRepo: RoleRepository,
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new UpdateRoleUseCase(roleRepo, memberRepo, exceptions),
          inject: [
            RoleRepository,
            WorkspaceMemberRepository,
            ExceptionsService,
          ],
        },
        {
          provide: UsecasesProxyModule.DELETE_ROLE_PROXY,
          useFactory: (
            roleRepo: RoleRepository,
            memberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
          ) => new DeleteRoleUseCase(roleRepo, memberRepo, exceptions),
          inject: [
            RoleRepository,
            WorkspaceMemberRepository,
            ExceptionsService,
          ],
        },

        {
          provide: UsecasesProxyModule.DELETE_WORKSPACE_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceRepository,
            exceptionsService: ExceptionsService,
          ) => new DeleteWorkspaceUseCase(workspaceRepo, exceptionsService),
          inject: [WorkspaceRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.UPLOAD_IMAGE_PROXY,
          useFactory: (
            uploadService: CloudinaryService,
            mediaRepo: MediaRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new UploadImageUseCase(uploadService, mediaRepo, exceptionsService),
          inject: [CloudinaryService, MediaRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.DELETE_IMAGE_PROXY,
          useFactory: (
            uploadService: CloudinaryService,
            mediaRepo: MediaRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new DeleteImageUseCase(uploadService, mediaRepo, exceptionsService),
          inject: [CloudinaryService, MediaRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.CLEANUP_ORPHANED_MEDIA_PROXY,
          useFactory: (
            uploadService: CloudinaryService,
            mediaRepo: MediaRepository,
          ) => new CleanupOrphanedMediaUseCase(uploadService, mediaRepo),
          inject: [CloudinaryService, MediaRepository],
        },
        {
          provide: UsecasesProxyModule.CREATE_WORKSPACE_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceRepository,
            exceptionsService: ExceptionsService,
            mediaRepo: MediaRepository,
            roleRepo: RoleRepository,
            memberRepo: WorkspaceMemberRepository,
            workspaceConfigRepo: WorkspaceConfigRepositoryImpl,
            systemConfigRepo: SystemConfigRepositoryImpl,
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
            WorkspaceRepository,
            ExceptionsService,
            MediaRepository,
            RoleRepository,
            WorkspaceMemberRepository,
            WorkspaceConfigRepositoryImpl,
            SystemConfigRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACES_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceRepository,
            memberRepo: WorkspaceMemberRepository,
          ) => new GetWorkspacesUseCase(workspaceRepo, memberRepo),
          inject: [WorkspaceRepository, WorkspaceMemberRepository],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACE_CONFIG_PROXY,
          useFactory: (
            workspaceConfigRepo: WorkspaceConfigRepositoryImpl,
            workspaceMemberRepo: WorkspaceMemberRepository,
            exceptions: ExceptionsService,
            systemConfigRepo: SystemConfigRepositoryImpl,
          ) =>
            new GetWorkspaceConfigUseCase(
              workspaceConfigRepo,
              workspaceMemberRepo,
              exceptions,
              systemConfigRepo,
            ),
          inject: [
            WorkspaceConfigRepositoryImpl,
            WorkspaceMemberRepository,
            ExceptionsService,
            SystemConfigRepositoryImpl,
          ],
        },
        {
          provide: UsecasesProxyModule.UPDATE_WORKSPACE_CONFIG_PROXY,
          useFactory: (
            workspaceConfigRepo: WorkspaceConfigRepositoryImpl,
            exceptionsService: ExceptionsService,
          ) =>
            new UpdateWorkspaceConfigUseCase(
              workspaceConfigRepo,
              exceptionsService,
            ),
          inject: [WorkspaceConfigRepositoryImpl, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.CREATE_TEAM_PROXY,
          useFactory: (
            teamRepo: TeamRepository,
            workspaceRepo: WorkspaceRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new CreateTeamUseCase(teamRepo, workspaceRepo, exceptionsService),
          inject: [TeamRepository, WorkspaceRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.ASSIGN_USER_TO_TEAM_PROXY,
          useFactory: (
            teamRepo: TeamRepository,
            userRepo: UserRepository,
            exceptionsService: ExceptionsService,
          ) =>
            new AssignUserToTeamUseCase(teamRepo, userRepo, exceptionsService),
          inject: [TeamRepository, UserRepository, ExceptionsService],
        },
        {
          provide: UsecasesProxyModule.DELETE_TEAM_PROXY,
          useFactory: (teamRepo: TeamRepository, userRepo: UserRepository) =>
            new DeleteTeamUseCase(teamRepo, userRepo),
          inject: [TeamRepository, UserRepository],
        },

        {
          inject: [
            UserRepository,
            BcryptService,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
            WorkspaceMemberRepository,
            ProjectMemberRepository,
            RoleRepository,
          ],
          provide: UsecasesProxyModule.LOGIN_USECASES_PROXY,
          useFactory: (
            userRepo: UserRepository,
            bcrypt: BcryptService,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
            workspaceMemberRepo: WorkspaceMemberRepository,
            projectMemberRepo: ProjectMemberRepository,
            roleRepo: RoleRepository,
          ) =>
            new LoginUseCases(
              userRepo,
              bcrypt,
              jwt,
              config,
              exceptions,
              workspaceMemberRepo,
              projectMemberRepo,
              roleRepo,
            ),
        },
        {
          inject: [
            UserRepository,
            OtpRepository,
            BcryptService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.SIGNUP_USECASES_PROXY,
          useFactory: (
            userRepo: UserRepository,
            otpRepo: OtpRepository,
            bcrypt: BcryptService,
            exceptions: ExceptionsService,
          ) => new SignupUseCases(userRepo, otpRepo, bcrypt, exceptions),
        },
        {
          inject: [UserRepository, OtpRepository],
          provide: UsecasesProxyModule.REQUEST_PASSWORD_RESET_PROXY,
          useFactory: (userRepo: UserRepository, otpRepo: OtpRepository) =>
            new ForgotPasswordUseCases(userRepo, otpRepo),
        },
        {
          inject: [
            UserRepository,
            OtpRepository,
            ExceptionsService,
            BcryptService,
          ],
          provide: UsecasesProxyModule.RESET_PASSWORD_PROXY,
          useFactory: (
            userRepo: UserRepository,
            otpRepo: OtpRepository,
            exceptions: ExceptionsService,
            bcrypt: BcryptService,
          ) => new ResetPasswordUseCases(userRepo, otpRepo, exceptions, bcrypt),
        },
        {
          inject: [UserRepository, OtpRepository, ExceptionsService],
          provide: UsecasesProxyModule.VERIFY_SIGNUP_OTP_PROXY,
          useFactory: (
            userRepo: UserRepository,
            otpRepo: OtpRepository,
            exceptions: ExceptionsService,
          ) => new VerifyEmailUseCases(userRepo, otpRepo, exceptions),
        },
        {
          inject: [
            TokenBlacklistRepository,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.LOGOUT_PROXY,
          useFactory: (
            blacklistRepo: TokenBlacklistRepository,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
          ) => new LogoutUseCases(blacklistRepo, exceptions),
        },
        {
          inject: [
            UserRepository,
            TokenBlacklistRepository,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
            WorkspaceMemberRepository,
            ProjectMemberRepository,
            RoleRepository,
          ],
          provide: UsecasesProxyModule.REFRESH_TOKEN_PROXY,
          useFactory: (
            userRepo: UserRepository,
            blacklistRepo: TokenBlacklistRepository,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
            workspaceMemberRepo: WorkspaceMemberRepository,
            projectMemberRepo: ProjectMemberRepository,
            roleRepo: RoleRepository,
          ) =>
            new RefreshTokenUseCases(
              userRepo,
              blacklistRepo,
              jwt,
              config,
              exceptions,
              workspaceMemberRepo,
              projectMemberRepo,
              roleRepo,
            ),
        },
        {
          inject: [UserRepository, ExceptionsService],
          provide: UsecasesProxyModule.GET_CURRENT_USER_PROXY,
          useFactory: (
            userRepo: UserRepository,
            exceptions: ExceptionsService,
          ) => new GetCurrentUserUseCases(userRepo, exceptions),
        },
        {
          inject: [UserRepository, OtpRepository, ExceptionsService],
          provide: UsecasesProxyModule.RESEND_SIGNUP_OTP_PROXY,
          useFactory: (
            userRepo: UserRepository,
            otpRepo: OtpRepository,
            exceptions: ExceptionsService,
          ) => new ResendSignupOtpUseCases(userRepo, otpRepo, exceptions),
        },
        {
          inject: [UserRepository, ExceptionsService],
          provide: UsecasesProxyModule.REGISTER_FCM_PROXY,
          useFactory: (
            userRepo: UserRepository,
            exceptions: ExceptionsService,
          ) => new RegisterFcmUseCases(userRepo, exceptions),
        },
        {
          inject: [UserRepository, ExceptionsService],
          provide: UsecasesProxyModule.DELETE_ACCOUNT_PROXY,
          useFactory: (
            userRepo: UserRepository,
            exceptions: ExceptionsService,
          ) => new DeleteAccountUseCases(userRepo, exceptions),
        },
        {
          inject: [UserRepository, ExceptionsService],
          provide: UsecasesProxyModule.UPDATE_PROFILE_PROXY,
          useFactory: (
            userRepo: UserRepository,
            exceptions: ExceptionsService,
          ) => new UpdateProfileUseCases(userRepo, exceptions),
        },
        {
          provide: UsecasesProxyModule.UPDATE_WORKSPACE_PROXY,
          useFactory: (
            workspaceRepo: WorkspaceRepository,
            exceptionsService: ExceptionsService,
          ) => new UpdateWorkspaceUseCase(workspaceRepo, exceptionsService),
          inject: [WorkspaceRepository, ExceptionsService],
        },
        {
          inject: [SprintRepository],
          provide: UsecasesProxyModule.START_SPRINT_PROXY,
          useFactory: (sprintRepository: SprintRepository) =>
            new StartSprintUseCase(sprintRepository),
        },
        {
          inject: [NotificationRepository],
          provide: UsecasesProxyModule.GET_NOTIFICATIONS_PROXY,
          useFactory: (notificationRepo: NotificationRepository) =>
            new GetNotificationsUseCase(notificationRepo),
        },
        {
          inject: [NotificationRepository],
          provide: UsecasesProxyModule.MARK_NOTIFICATION_READ_PROXY,
          useFactory: (notificationRepo: NotificationRepository) =>
            new MarkNotificationReadUseCase(notificationRepo),
        },
        {
          inject: [GroupRepository],
          provide: UsecasesProxyModule.CREATE_GROUP_PROXY,
          useFactory: (groupRepo: GroupRepository) =>
            new CreateGroupUseCase(groupRepo),
        },
        {
          inject: [
            GroupRepository,
            WorkspaceMemberRepository,
            RoleRepository,
            GroupMemberRepository,
          ],
          provide: UsecasesProxyModule.GET_GROUPS_PROXY,
          useFactory: (
            groupRepo: GroupRepository,
            memberRepo: WorkspaceMemberRepository,
            roleRepo: RoleRepository,
            groupMemberRepo: GroupMemberRepository,
          ) =>
            new GetGroupsUseCase(
              groupRepo,
              memberRepo,
              roleRepo,
              groupMemberRepo,
            ),
        },
        {
          inject: [GroupRepository],
          provide: UsecasesProxyModule.GET_GROUP_PROXY,
          useFactory: (groupRepo: GroupRepository) =>
            new GetGroupUseCase(groupRepo),
        },
        {
          inject: [GroupRepository],
          provide: UsecasesProxyModule.UPDATE_GROUP_PROXY,
          useFactory: (groupRepo: GroupRepository) =>
            new UpdateGroupUseCase(groupRepo),
        },
        {
          inject: [GroupRepository],
          provide: UsecasesProxyModule.DELETE_GROUP_PROXY,
          useFactory: (groupRepo: GroupRepository) =>
            new DeleteGroupUseCase(groupRepo),
        },
        {
          inject: [DepartmentRepository],
          provide: UsecasesProxyModule.CREATE_DEPARTMENT_PROXY,
          useFactory: (departmentRepo: DepartmentRepository) =>
            new CreateDepartmentUseCase(departmentRepo),
        },
        {
          inject: [DepartmentRepository],
          provide: UsecasesProxyModule.GET_DEPARTMENTS_PROXY,
          useFactory: (departmentRepo: DepartmentRepository) =>
            new GetDepartmentsUseCase(departmentRepo),
        },
        {
          inject: [DepartmentRepository],
          provide: UsecasesProxyModule.UPDATE_DEPARTMENT_PROXY,
          useFactory: (departmentRepo: DepartmentRepository) =>
            new UpdateDepartmentUseCase(departmentRepo),
        },
        {
          inject: [DepartmentRepository],
          provide: UsecasesProxyModule.DELETE_DEPARTMENT_PROXY,
          useFactory: (departmentRepo: DepartmentRepository) =>
            new DeleteDepartmentUseCase(departmentRepo),
        },
        {
          inject: [EmploymentTypeRepository],
          provide: UsecasesProxyModule.CREATE_EMPLOYMENT_TYPE_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeRepository) =>
            new CreateEmploymentTypeUseCase(employmentTypeRepository),
        },
        {
          inject: [EmploymentTypeRepository],
          provide: UsecasesProxyModule.GET_EMPLOYMENT_TYPES_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeRepository) =>
            new GetEmploymentTypesUseCase(employmentTypeRepository),
        },
        {
          inject: [EmploymentTypeRepository],
          provide: UsecasesProxyModule.UPDATE_EMPLOYMENT_TYPE_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeRepository) =>
            new UpdateEmploymentTypeUseCase(employmentTypeRepository),
        },
        {
          inject: [EmploymentTypeRepository],
          provide: UsecasesProxyModule.DELETE_EMPLOYMENT_TYPE_PROXY,
          useFactory: (employmentTypeRepository: EmploymentTypeRepository) =>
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
