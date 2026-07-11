import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { User } from '@/domain/model/user';
import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { SignUpDto } from '@/infrastructure/controllers/auth/dto/request/sign-up.dto';

export class SignupUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly otpRepository: IOtpRepository,
    private readonly bcryptService: IBcryptService,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    data: SignUpDto,
  ): Promise<{ status: string; userId: string; email: string }> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    const password_hash = await this.bcryptService.hash(data.password);
    let savedUser: User;

    if (existingUser) {
      if (existingUser.is_email_verified === true) {
        this.exceptionsService.badRequestException({
          message: 'auth.error.USER_ALREADY_EXISTS',
        });
      }

      const updatedUser = await this.userRepository.update(existingUser.id!, {
        password_hash,
        full_name: data.full_name,
      });
      savedUser = updatedUser || existingUser;
    } else {
      const newUser = new User();
      newUser.email = data.email;
      newUser.password_hash = password_hash;
      newUser.full_name = data.full_name;
      newUser.is_email_verified = false; // Initially unverified
      newUser.status = 'pending'; // Initially pending
      newUser.global_role = 'user';
      savedUser = await this.userRepository.insert(newUser);
    }

    const isDev = process.env.NODE_ENV === 'development';
    const otp = isDev
      ? '000000'
      : Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    await this.otpRepository.insert(savedUser.email, otp, 'signup');
    // console.log(`[Mock Email] Signup OTP for ${savedUser.email} is ${otp}`);

    return {
      status: 'success',
      userId: savedUser.id!,
      email: savedUser.email,
    };
  }
}
