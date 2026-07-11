import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { TokenResponseDto } from '@/infrastructure/controllers/auth/dto/common/token-response.dto';
import { UserResponseDto } from '@/infrastructure/controllers/auth/dto/common/user-response.dto';
import { ForgotPasswordDto } from '@/infrastructure/controllers/auth/dto/forgot-password/forgot-password.dto';
import { LoginDto } from '@/infrastructure/controllers/auth/dto/login/login.dto';
import { RefreshTokenDto } from '@/infrastructure/controllers/auth/dto/refresh-token/refresh-token.dto';
import { RegisterFcmDto } from '@/infrastructure/controllers/auth/dto/register-fcm/register-fcm.dto';
import { ResendSignupOtpDto } from '@/infrastructure/controllers/auth/dto/resend-signup-otp/resend-signup-otp.dto';
import { PasswordResetDto } from '@/infrastructure/controllers/auth/dto/reset-password/password-reset.dto';
import { SignUpDto } from '@/infrastructure/controllers/auth/dto/sign-up/sign-up.dto';
import { SignupResponseDto } from '@/infrastructure/controllers/auth/dto/sign-up/signup-response.dto';
import { VerifySignupOtpDto } from '@/infrastructure/controllers/auth/dto/verify-signup-otp/verify-signup-otp.dto';
import { StatusMessageResponseDto } from '@/infrastructure/controllers/common/dto/status-message-response.dto';
import { StatusResponseDto } from '@/infrastructure/controllers/common/dto/status-response.dto';

export interface IAuthController {
  /**
   * Authenticates a user using their email and password.
   *
   * @param loginDto - The payload containing the user's login credentials.
   * @returns A promise that resolves to the access and refresh tokens wrapped in a `TokenResponseDto`.
   * @throws {BadRequestException} If the provided data fails validation.
   * @throws {UnauthorizedException} If the credentials are invalid or the email is unverified.
   */
  login(loginDto: LoginDto): Promise<TokenResponseDto>;

  /**
   * Registers a new user account in the system and sends an OTP for verification.
   *
   * @param signUpDto - The payload containing the user's registration data (e.g., email, password).
   * @returns A promise that resolves to the newly created user's data wrapped in a `SignupResponseDto`.
   * @throws {BadRequestException} If the provided data fails validation.
   * @throws {ConflictException} If a user with the provided email already exists.
   */
  signup(signUpDto: SignUpDto): Promise<SignupResponseDto>;

  /**
   * Verifies a newly registered user's email address using the provided OTP.
   *
   * @param verifyDto - The payload containing the user's email and the received OTP.
   * @returns A promise that resolves to a `StatusMessageResponseDto` indicating success.
   * @throws {BadRequestException} If the provided OTP is invalid, expired, or the user cannot be verified.
   */
  verifyEmail(verifyDto: VerifySignupOtpDto): Promise<StatusMessageResponseDto>;

  /**
   * Resends the email verification OTP for users who have not yet verified their email.
   *
   * @param dto - The payload containing the user's email address.
   * @returns A promise that resolves to a `StatusMessageResponseDto` indicating the OTP was sent.
   * @throws {BadRequestException} If the user is already verified.
   * @throws {NotFoundException} If the user with the specified email cannot be found.
   */
  resendSignupOtp(dto: ResendSignupOtpDto): Promise<StatusMessageResponseDto>;

  /**
   * Refreshes the user's authentication session by generating new access and refresh tokens.
   *
   * @param refreshTokenDto - The payload containing the current valid refresh token.
   * @returns A promise that resolves to a new set of tokens wrapped in a `TokenResponseDto`.
   * @throws {BadRequestException} If the token data fails validation.
   * @throws {UnauthorizedException} If the refresh token is invalid or expired.
   */
  refresh(refreshTokenDto: RefreshTokenDto): Promise<TokenResponseDto>;

  /**
   * Logs out the currently authenticated user by blacklisting their access token.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @returns A promise that resolves to a `StatusResponseDto` confirming the logout.
   * @throws {UnauthorizedException} If the user is not authenticated or the token is invalid.
   */
  logout(req: RequestWithUser): Promise<StatusResponseDto>;

  /**
   * Initiates the password reset process by sending an OTP to the user's email.
   *
   * @param forgotPasswordDto - The payload containing the email of the user who forgot their password.
   * @returns A promise that resolves to a `StatusMessageResponseDto` indicating the OTP was sent.
   * @throws {BadRequestException} If the email data fails validation.
   * @throws {NotFoundException} If the user with the specified email cannot be found.
   */
  forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<StatusMessageResponseDto>;

  /**
   * Resets the user's password using the OTP received via email and the new password.
   *
   * @param resetDto - The payload containing the user's email, the OTP, and the new password.
   * @returns A promise that resolves to a `StatusMessageResponseDto` confirming the password reset.
   * @throws {BadRequestException} If the OTP is invalid or expired.
   */
  resetPassword(resetDto: PasswordResetDto): Promise<StatusMessageResponseDto>;

  /**
   * Retrieves the profile information of the currently authenticated user.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @returns A promise that resolves to the user's profile wrapped in a `UserResponseDto`.
   * @throws {NotFoundException} If the authenticated user's profile cannot be found.
   * @throws {UnauthorizedException} If the user is not properly authenticated.
   */
  getCurrentUser(req: RequestWithUser): Promise<UserResponseDto>;

  /**
   * Registers a Firebase Cloud Messaging (FCM) token for the authenticated user to enable push notifications.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param dto - The payload containing the device's FCM token.
   * @returns A promise that resolves to a `StatusResponseDto` confirming the token registration.
   * @throws {NotFoundException} If the user cannot be found in the system.
   * @throws {BadRequestException} If the FCM token payload fails validation.
   */
  registerFcm(
    req: RequestWithUser,
    dto: RegisterFcmDto,
  ): Promise<StatusResponseDto>;

  /**
   * Permanently deletes the currently authenticated user's account and all associated data.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @returns A promise that resolves to a `StatusResponseDto` confirming the account deletion.
   * @throws {NotFoundException} If the user to be deleted cannot be found.
   * @throws {UnauthorizedException} If the user is not authenticated.
   */
  deleteAccount(req: RequestWithUser): Promise<StatusResponseDto>;
}
