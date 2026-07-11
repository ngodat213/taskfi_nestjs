import {
  Controller,
  Post,
  Body,
  Inject,
  Get,
  Delete,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import { LoginDto } from '@/infrastructure/controllers/auth/dto/request/login.dto';
import { SignUpDto } from '@/infrastructure/controllers/auth/dto/request/sign-up.dto';
import { RefreshTokenDto } from '@/infrastructure/controllers/auth/dto/request/refresh-token.dto';
import { ForgotPasswordDto } from '@/infrastructure/controllers/auth/dto/request/forgot-password.dto';
import { PasswordResetDto } from '@/infrastructure/controllers/auth/dto/request/password-reset.dto';
import { VerifySignupOtpDto } from '@/infrastructure/controllers/auth/dto/request/verify-signup-otp.dto';
import { ResendSignupOtpDto } from '@/infrastructure/controllers/auth/dto/request/resend-signup-otp.dto';
import { RegisterFcmDto } from '@/infrastructure/controllers/auth/dto/request/register-fcm.dto';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';

import { LoginUseCases } from '@/usecases/auth/login/login.usecase';
import { SignupUseCases } from '@/usecases/auth/signup/signup.usecase';
import { RefreshTokenUseCases } from '@/usecases/auth/refresh-token/refresh-token.usecase';
import { LogoutUseCases } from '@/usecases/auth/logout/logout.usecase';
import { ForgotPasswordUseCases } from '@/usecases/auth/forgot-password/forgot-password.usecase';
import { ResetPasswordUseCases } from '@/usecases/auth/reset-password/reset-password.usecase';
import { VerifyEmailUseCases } from '@/usecases/auth/verify-email/verify-email.usecase';
import { GetCurrentUserUseCases } from '@/usecases/auth/get-current-user/get-current-user.usecase';
import { ResendSignupOtpUseCases } from '@/usecases/auth/resend-signup-otp/resend-signup-otp.usecase';
import { RegisterFcmUseCases } from '@/usecases/auth/register-fcm/register-fcm.usecase';
import { DeleteAccountUseCases } from '@/usecases/auth/delete-account/delete-account.usecase';

import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { TokenResponseDto } from '@/infrastructure/controllers/auth/dto/response/token-response.dto';
import { SignupResponseDto } from '@/infrastructure/controllers/auth/dto/response/signup-response.dto';
import { StatusMessageResponseDto } from '@/infrastructure/controllers/auth/dto/response/status-message-response.dto';
import { StatusResponseDto } from '@/infrastructure/controllers/auth/dto/response/status-response.dto';
import { UserResponseDto } from '@/infrastructure/controllers/auth/dto/response/user-response.dto';
import { WrappedTokenResponseDto } from '@/infrastructure/controllers/auth/dto/response/wrapped-token-response.dto';
import { WrappedSignupResponseDto } from '@/infrastructure/controllers/auth/dto/response/wrapped-signup-response.dto';
import { WrappedStatusMessageResponseDto } from '@/infrastructure/controllers/auth/dto/response/wrapped-status-message-response.dto';
import { WrappedStatusResponseDto } from '@/infrastructure/controllers/auth/dto/response/wrapped-status-response.dto';
import { WrappedUserResponseDto } from '@/infrastructure/controllers/auth/dto/response/wrapped-user-response.dto';
import { LoginErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/login-error-response.dto';
import { SignupErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/signup-error-response.dto';
import { VerifyEmailErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/verify-email-error-response.dto';
import { ResendOtpErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/resend-otp-error-response.dto';
import { RefreshErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/refresh-error-response.dto';
import { ForgotPasswordErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/forgot-password-error-response.dto';
import { ResetPasswordErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/reset-password-error-response.dto';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/fcm-error-response.dto';

@ApiTags('auth')
@ApiHeader({
  name: 'Accept-Language',
  description: 'Language code (en, vi)',
  required: false,
})
@Controller('auth')
export class AuthController {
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
    badRequestDesc: 'Invalid credentials or unverified email',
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
    badRequestDesc: 'Email already exists or validation failed',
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
    badRequestDesc: 'User already verified or not found',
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
    badRequestDesc: 'Invalid refresh token',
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
    isProtected: true,
  })
  @Post('logout')
  async logout(@Request() req: RequestWithUser): Promise<StatusResponseDto> {
    return await this.logoutUseCase.execute(req.user.token ?? '', req.user.exp);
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
    badRequestDesc: 'User not found',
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
    isProtected: true,
  })
  @Get('me')
  async getCurrentUser(
    @Request() req: RequestWithUser,
  ): Promise<UserResponseDto> {
    const user = await this.getCurrentUserUseCase.execute(req.user.id);
    return user as UserResponseDto;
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
    isProtected: true,
  })
  @Delete('account')
  async deleteAccount(
    @Request() req: RequestWithUser,
  ): Promise<StatusResponseDto> {
    return await this.deleteAccountUseCase.execute(req.user.id);
  }
}
