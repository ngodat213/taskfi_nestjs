import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Inject,
  Patch,
  Post,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';

import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { IAuthController } from '@/infrastructure/controllers/auth/auth.controller.interface';
import { TokenResponseDto } from '@/infrastructure/controllers/auth/dto/common/token-response.dto';
import { UserResponseDto } from '@/infrastructure/controllers/auth/dto/common/user-response.dto';
import { WrappedTokenResponseDto } from '@/infrastructure/controllers/auth/dto/common/wrapped-token-response.dto';
import { WrappedUserResponseDto } from '@/infrastructure/controllers/auth/dto/common/wrapped-user-response.dto';
import { ForgotPasswordErrorResponseDto } from '@/infrastructure/controllers/auth/dto/forgot-password/forgot-password-error-response.dto';
import { ForgotPasswordDto } from '@/infrastructure/controllers/auth/dto/forgot-password/forgot-password.dto';
import { LoginErrorResponseDto } from '@/infrastructure/controllers/auth/dto/login/login-error-response.dto';
import { LoginDto } from '@/infrastructure/controllers/auth/dto/login/login.dto';
import { RefreshErrorResponseDto } from '@/infrastructure/controllers/auth/dto/refresh-token/refresh-error-response.dto';
import { RefreshTokenDto } from '@/infrastructure/controllers/auth/dto/refresh-token/refresh-token.dto';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { RegisterFcmDto } from '@/infrastructure/controllers/auth/dto/register-fcm/register-fcm.dto';
import { ResendOtpErrorResponseDto } from '@/infrastructure/controllers/auth/dto/resend-signup-otp/resend-otp-error-response.dto';
import { ResendSignupOtpDto } from '@/infrastructure/controllers/auth/dto/resend-signup-otp/resend-signup-otp.dto';
import { PasswordResetDto } from '@/infrastructure/controllers/auth/dto/reset-password/password-reset.dto';
import { ResetPasswordErrorResponseDto } from '@/infrastructure/controllers/auth/dto/reset-password/reset-password-error-response.dto';
import { SignUpDto } from '@/infrastructure/controllers/auth/dto/sign-up/sign-up.dto';
import { SignupErrorResponseDto } from '@/infrastructure/controllers/auth/dto/sign-up/signup-error-response.dto';
import { SignupResponseDto } from '@/infrastructure/controllers/auth/dto/sign-up/signup-response.dto';
import { WrappedSignupResponseDto } from '@/infrastructure/controllers/auth/dto/sign-up/wrapped-signup-response.dto';
import { UpdateProfileDto } from '@/infrastructure/controllers/auth/dto/update-profile/update-profile.dto';
import { VerifyEmailErrorResponseDto } from '@/infrastructure/controllers/auth/dto/verify-email/verify-email-error-response.dto';
import { VerifySignupOtpDto } from '@/infrastructure/controllers/auth/dto/verify-signup-otp/verify-signup-otp.dto';
import { ConflictErrorResponseDto } from '@/infrastructure/controllers/common/dto/conflict-error-response.dto';
import { NotFoundErrorResponseDto } from '@/infrastructure/controllers/common/dto/not-found-error-response.dto';
import { StatusMessageResponseDto } from '@/infrastructure/controllers/common/dto/status-message-response.dto';
import { StatusResponseDto } from '@/infrastructure/controllers/common/dto/status-response.dto';
import { WrappedStatusMessageResponseDto } from '@/infrastructure/controllers/common/dto/wrapped-status-message-response.dto';
import { WrappedStatusResponseDto } from '@/infrastructure/controllers/common/dto/wrapped-status-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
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

@ApiTags('Auth')
@ApiHeader({
  name: 'Accept-Language',
  description: 'Language code (en, vi)',
  required: false,
})
@Controller('auth')
export class AuthController implements IAuthController {
  constructor(
    @Inject(UsecasesProxyModule.LOGIN_USECASES_PROXY)
    private readonly loginUseCase: LoginUseCases,
    @Inject(UsecasesProxyModule.SIGNUP_USECASES_PROXY)
    private readonly signupUseCase: SignupUseCases,
    @Inject(UsecasesProxyModule.REFRESH_TOKEN_PROXY)
    private readonly refreshTokenUseCase: RefreshTokenUseCases,
    @Inject(UsecasesProxyModule.LOGOUT_PROXY)
    private readonly logoutUseCase: LogoutUseCases,
    @Inject(UsecasesProxyModule.REQUEST_PASSWORD_RESET_PROXY)
    private readonly forgotPasswordUseCase: ForgotPasswordUseCases,
    @Inject(UsecasesProxyModule.RESET_PASSWORD_PROXY)
    private readonly resetPasswordUseCase: ResetPasswordUseCases,
    @Inject(UsecasesProxyModule.VERIFY_SIGNUP_OTP_PROXY)
    private readonly verifyEmailUseCase: VerifyEmailUseCases,
    @Inject(UsecasesProxyModule.GET_CURRENT_USER_PROXY)
    private readonly getCurrentUserUseCase: GetCurrentUserUseCases,
    @Inject(UsecasesProxyModule.RESEND_SIGNUP_OTP_PROXY)
    private readonly resendSignupOtpUseCase: ResendSignupOtpUseCases,
    @Inject(UsecasesProxyModule.REGISTER_FCM_PROXY)
    private readonly registerFcmUseCase: RegisterFcmUseCases,
    @Inject(UsecasesProxyModule.DELETE_ACCOUNT_PROXY)
    private readonly deleteAccountUseCase: DeleteAccountUseCases,
    @Inject(UsecasesProxyModule.UPDATE_PROFILE_PROXY)
    private readonly updateProfileUseCase: UpdateProfileUseCases,
  ) {}

  // ===========================================================================
  // [POST] /auth/login
  // Authenticates a user using email and password, returning access and refresh tokens.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Login user',
    responseType: WrappedTokenResponseDto,
    responseDesc: 'Return JWT token and refresh token.',
    badRequestType: LoginErrorResponseDto,
    badRequestDesc: 'Validation failed',
    unauthorizedType: LoginErrorResponseDto,
    unauthorizedDesc: 'Invalid credentials',
  })
  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<TokenResponseDto> {
    return await this.loginUseCase.execute(loginDto.email, loginDto.password);
  }

  // ===========================================================================
  // [POST] /auth/signup
  // Creates a new user account and sends an OTP to the provided email for verification.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Register a new user',
    status: HttpStatus.CREATED,
    responseType: WrappedSignupResponseDto,
    responseDesc: 'User successfully created.',
    badRequestType: SignupErrorResponseDto,
    badRequestDesc: 'Validation failed',
    conflictType: ConflictErrorResponseDto,
    conflictDesc: 'Email already exists',
  })
  @Post('signup')
  async signup(@Body() signUpDto: SignUpDto): Promise<SignupResponseDto> {
    return await this.signupUseCase.execute(signUpDto);
  }

  // ===========================================================================
  // [POST] /auth/verify-email
  // Verifies a newly registered user's email address using the OTP sent to them.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Verify email with OTP',
    responseType: WrappedStatusMessageResponseDto,
    responseDesc: 'Email verified successfully.',
    badRequestType: VerifyEmailErrorResponseDto,
    badRequestDesc: 'Invalid or expired OTP',
  })
  @Post('verify-email')
  async verifyEmail(
    @Body() verifyDto: VerifySignupOtpDto,
  ): Promise<StatusMessageResponseDto> {
    return await this.verifyEmailUseCase.execute(
      verifyDto.email,
      verifyDto.otp,
    );
  }

  // ===========================================================================
  // [POST] /auth/resend-signup-otp
  // Resends the email verification OTP for users who haven't verified their email yet.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Resend signup OTP',
    responseType: WrappedStatusMessageResponseDto,
    responseDesc: 'OTP resent successfully.',
    badRequestType: ResendOtpErrorResponseDto,
    badRequestDesc: 'User already verified',
    notFoundType: NotFoundErrorResponseDto,
    notFoundDesc: 'User not found',
  })
  @Post('resend-signup-otp')
  async resendSignupOtp(
    @Body() dto: ResendSignupOtpDto,
  ): Promise<StatusMessageResponseDto> {
    return await this.resendSignupOtpUseCase.execute(dto.email);
  }

  // ===========================================================================
  // [POST] /auth/refresh
  // Generates a new set of access and refresh tokens using a valid refresh token.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Refresh access token',
    responseType: WrappedTokenResponseDto,
    responseDesc: 'Return new JWT token and refresh token.',
    badRequestType: RefreshErrorResponseDto,
    badRequestDesc: 'Validation failed',
    unauthorizedType: RefreshErrorResponseDto,
    unauthorizedDesc: 'Invalid refresh token',
  })
  @Post('refresh')
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<TokenResponseDto> {
    return await this.refreshTokenUseCase.execute(refreshTokenDto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @AuthEndpoint({
    summary: 'Logout user (blacklist token)',
    responseType: WrappedStatusResponseDto,
    responseDesc: 'Token blacklisted.',
    badRequestType: FcmErrorResponseDto,
    badRequestDesc: 'Validation failed',
    notFoundType: NotFoundErrorResponseDto,
    isProtected: true,
  })
  @Post('logout')
  async logout(
    @Request() req: RequestWithUser,
    @Body() body?: { refreshToken?: string },
  ): Promise<StatusResponseDto> {
    return await this.logoutUseCase.execute(
      req.user.token ?? '',
      req.user.exp,
      body?.refreshToken,
    );
  }

  // ===========================================================================
  // [POST] /auth/forgot-password
  // Initiates the password reset process by sending an OTP to the user's email.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Request password reset OTP',
    responseType: WrappedStatusMessageResponseDto,
    responseDesc: 'OTP sent to email.',
    badRequestType: ForgotPasswordErrorResponseDto,
    badRequestDesc: 'Validation failed',
    notFoundType: NotFoundErrorResponseDto,
    notFoundDesc: 'User not found',
  })
  @Post('forgot-password')
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<StatusMessageResponseDto> {
    return await this.forgotPasswordUseCase.execute(forgotPasswordDto.email);
  }

  // ===========================================================================
  // [POST] /auth/reset-password
  // Resets the user's password using the OTP received in their email.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Reset password with OTP',
    responseType: WrappedStatusMessageResponseDto,
    responseDesc: 'Password reset successfully.',
    badRequestType: ResetPasswordErrorResponseDto,
    badRequestDesc: 'Invalid or expired OTP',
  })
  @Post('reset-password')
  async resetPassword(
    @Body() resetDto: PasswordResetDto,
  ): Promise<StatusMessageResponseDto> {
    return await this.resetPasswordUseCase.execute(
      resetDto.email,
      resetDto.otp,
      resetDto.newPassword,
    );
  }

  // ===========================================================================
  // [GET] /auth/me
  // Retrieves the profile information of the currently authenticated user.
  // ===========================================================================
  @UseGuards(JwtAuthGuard)
  @AuthEndpoint({
    summary: 'Get current user profile',
    responseType: WrappedUserResponseDto,
    responseDesc: 'Return user profile.',
    notFoundType: NotFoundErrorResponseDto,
    isProtected: true,
  })
  @Get('me')
  async getCurrentUser(
    @Request() req: RequestWithUser,
  ): Promise<UserResponseDto> {
    const user = await this.getCurrentUserUseCase.execute(req.user.id);
    return UserResponseDto.fromDomain(user);
  }

  // ===========================================================================
  // [PUT] /auth/me
  // Updates the profile information of the currently authenticated user.
  // ===========================================================================
  @UseGuards(JwtAuthGuard)
  @AuthEndpoint({
    summary: 'Update current user profile',
    responseType: WrappedUserResponseDto,
    responseDesc: 'Return updated user profile.',
    notFoundType: NotFoundErrorResponseDto,
    isProtected: true,
  })
  @Put('me')
  async updateProfile(
    @Request() req: RequestWithUser,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    const user = await this.updateProfileUseCase.execute(
      req.user.id,
      dto.fullName,
      dto.avatarPublicId,
    );
    return UserResponseDto.fromDomain(user);
  }

  @UseGuards(JwtAuthGuard)
  @AuthEndpoint({
    summary: 'Update current user profile via PATCH',
    responseType: WrappedUserResponseDto,
    responseDesc: 'Return updated user profile.',
    notFoundType: NotFoundErrorResponseDto,
    isProtected: true,
  })
  @Patch('me')
  async patchProfile(
    @Request() req: RequestWithUser,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    return this.updateProfile(req, dto);
  }

  // ===========================================================================
  // [POST] /auth/fcm-token
  // Registers a Firebase Cloud Messaging (FCM) token for push notifications.
  // ===========================================================================
  @UseGuards(JwtAuthGuard)
  @AuthEndpoint({
    summary: 'Register FCM Token',
    responseType: WrappedStatusResponseDto,
    responseDesc: 'FCM Token registered.',
    badRequestType: FcmErrorResponseDto,
    badRequestDesc: 'Validation failed',
    notFoundType: NotFoundErrorResponseDto,
    isProtected: true,
  })
  @Post('fcm-token')
  async registerFcm(
    @Request() req: RequestWithUser,
    @Body() dto: RegisterFcmDto,
  ): Promise<StatusResponseDto> {
    return await this.registerFcmUseCase.execute(req.user.id, dto.token);
  }

  // ===========================================================================
  // [DELETE] /auth/account
  // Permanently deletes the currently authenticated user's account and all associated data.
  // ===========================================================================
  @UseGuards(JwtAuthGuard)
  @AuthEndpoint({
    summary: 'Delete current account',
    responseType: WrappedStatusResponseDto,
    responseDesc: 'Account deleted.',
    notFoundType: NotFoundErrorResponseDto,
    isProtected: true,
  })
  @Delete('account')
  async deleteAccount(
    @Request() req: RequestWithUser,
  ): Promise<StatusResponseDto> {
    return await this.deleteAccountUseCase.execute(req.user.id);
  }
}
