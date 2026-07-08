import { TeamRepository } from '@/infrastructure/repositories/team/team.repository';
import { WorkspaceRepository } from '@/infrastructure/repositories/workspace/workspace.repository';
import { MediaRepository } from '@/infrastructure/repositories/media/media.repository';
import { CloudinaryService } from '@/infrastructure/services/cloudinary/cloudinary.service';
import { OtpRepository } from '@/infrastructure/repositories/otp/otp.repository';
import { UserRepository } from '@/infrastructure/repositories/user/user.repository';
import { TokenBlacklistRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist.repository';
import { EnvironmentConfigService } from '@/infrastructure/config/environment-config.service';
import { JwtTokenService } from '@/infrastructure/services/jwt.service';
import { BcryptService } from '@/infrastructure/services/bcrypt.service';
import { ExceptionsService } from '@/infrastructure/exceptions/exceptions.service';
import { DynamicModule, Module } from '@nestjs/common';

import { ExceptionsModule } from '@/infrastructure/exceptions/exceptions.module';
import { UploadImageUseCase } from '@/usecases/media/upload-image/upload-image.usecase';
import { CleanupOrphanedMediaUseCase } from '@/usecases/media/cleanup-orphaned-media/cleanup-orphaned-media.usecase';
import { CreateWorkspaceUseCase } from '@/usecases/workspace/create-workspace/create-workspace.usecase';
import { DeleteWorkspaceUseCase } from '@/usecases/workspace/delete-workspace/delete-workspace.usecase';
import { GetWorkspacesUseCase } from '@/usecases/workspace/get-workspaces/get-workspaces.usecase';
import { CreateTeamUseCase } from '@/usecases/team/create-team/create-team.usecase';
import { AssignUserToTeamUseCase } from '@/usecases/team/assign-user-to-team/assign-user-to-team.usecase';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';
import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config.module';
import { BcryptModule } from '@/infrastructure/services/bcrypt.module';
import { JwtTokenModule } from '@/infrastructure/services/jwt.module';
import { CloudinaryModule } from '@/infrastructure/services/cloudinary/cloudinary.module';

import { LoginUseCases } from '@/usecases/auth/login/login.usecase';
import { SignupUseCases } from '@/usecases/auth/signup/signup.usecase';
import { ForgotPasswordUseCases } from '@/usecases/auth/forgot-password/forgot-password.usecase';
import { ResetPasswordUseCases } from '@/usecases/auth/reset-password/reset-password.usecase';
import { VerifyEmailUseCases } from '@/usecases/auth/verify-email/verify-email.usecase';
import { LogoutUseCases } from '@/usecases/auth/logout/logout.usecase';
import { RefreshTokenUseCases } from '@/usecases/auth/refresh-token/refresh-token.usecase';
import { GetCurrentUserUseCases } from '@/usecases/auth/get-current-user/get-current-user.usecase';
import { ResendSignupOtpUseCases } from '@/usecases/auth/resend-signup-otp/resend-signup-otp.usecase';
import { RegisterFcmUseCases } from '@/usecases/auth/register-fcm/register-fcm.usecase';
import { DeleteAccountUseCases } from '@/usecases/auth/delete-account/delete-account.usecase';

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
  static UPLOAD_IMAGE_PROXY = 'UploadImageUseCaseProxy';
  static CLEANUP_ORPHANED_MEDIA_PROXY = 'CleanupOrphanedMediaUseCaseProxy';
  static CREATE_WORKSPACE_PROXY = 'CreateWorkspaceUseCaseProxy';
  static DELETE_WORKSPACE_PROXY = 'DeleteWorkspaceUseCaseProxy';
  static GET_WORKSPACES_PROXY = 'GetWorkspacesUseCaseProxy';
  static CREATE_TEAM_PROXY = 'CreateTeamUseCaseProxy';
  static ASSIGN_USER_TO_TEAM_PROXY = 'AssignUserToTeamUseCaseProxy';

  static register(): DynamicModule {
    return {
      module: UsecasesProxyModule,
      providers: [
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
          ) =>
            new CreateWorkspaceUseCase(
              workspaceRepo,
              exceptionsService,
              mediaRepo,
            ),
          inject: [WorkspaceRepository, ExceptionsService, MediaRepository],
        },
        {
          provide: UsecasesProxyModule.GET_WORKSPACES_PROXY,
          useFactory: (workspaceRepo: WorkspaceRepository) =>
            new GetWorkspacesUseCase(workspaceRepo),
          inject: [WorkspaceRepository],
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
          inject: [
            UserRepository,
            BcryptService,
            JwtTokenService,
            EnvironmentConfigService,
            ExceptionsService,
          ],
          provide: UsecasesProxyModule.LOGIN_USECASES_PROXY,
          useFactory: (
            userRepo: UserRepository,
            bcrypt: BcryptService,
            jwt: JwtTokenService,
            config: EnvironmentConfigService,
            exceptions: ExceptionsService,
          ) => new LoginUseCases(userRepo, bcrypt, jwt, config, exceptions),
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
          ],
          provide: UsecasesProxyModule.REFRESH_TOKEN_PROXY,
          useFactory: (
            userRepo: UserRepository,
            blacklistRepo: TokenBlacklistRepository,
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
          inject: [UserRepository, ExceptionsService, TokenBlacklistRepository],
          provide: UsecasesProxyModule.DELETE_ACCOUNT_PROXY,
          useFactory: (
            userRepo: UserRepository,
            exceptions: ExceptionsService,
            blacklistRepo: TokenBlacklistRepository,
          ) => new DeleteAccountUseCases(userRepo, exceptions, blacklistRepo),
        },
      ],
      exports: [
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
        UsecasesProxyModule.UPLOAD_IMAGE_PROXY,
        UsecasesProxyModule.CLEANUP_ORPHANED_MEDIA_PROXY,
        UsecasesProxyModule.CREATE_WORKSPACE_PROXY,
        UsecasesProxyModule.DELETE_WORKSPACE_PROXY,
        UsecasesProxyModule.GET_WORKSPACES_PROXY,
        UsecasesProxyModule.CREATE_TEAM_PROXY,
        UsecasesProxyModule.ASSIGN_USER_TO_TEAM_PROXY,
      ],
    };
  }
}
