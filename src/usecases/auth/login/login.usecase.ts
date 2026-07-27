import { IBcryptService } from '@/domain/config/bcrypt.interface';
import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService } from '@/domain/config/jwt.interface';
import { permissionsToBitmask } from '@/domain/constants/permissions-mask';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';

export class LoginUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly bcryptService: IBcryptService,
    private readonly jwtTokenService: IJwtService,
    private readonly configService: IEnvironmentConfigService,
    private readonly exceptionsService: IException,
    private readonly workspaceMemberRepo: WorkspaceMemberRepository,
    private readonly projectMemberRepo: ProjectMemberRepository,
    private readonly roleRepo: RoleRepository,
  ) {}

  async execute(
    email: string,
    pass: string,
  ): Promise<{ token: string; refreshToken: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (
      user === null ||
      user === undefined ||
      user.password_hash === null ||
      user.password_hash === undefined ||
      user.password_hash === ''
    ) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_CREDENTIALS',
        error: 'INVALID_CREDENTIALS',
      });
    }

    if (user.is_email_verified !== true) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.EMAIL_NOT_VERIFIED',
        error: 'EMAIL_NOT_VERIFIED',
      });
    }

    if (
      user.status === 'suspended' ||
      user.status === 'banned' ||
      user.status === 'blocked'
    ) {
      this.exceptionsService.forbiddenException({
        message: 'auth.error.USER_BLOCKED',
        error: 'USER_BLOCKED',
      });
    }

    const isPasswordMatch = await this.bcryptService.compare(
      pass,
      user.password_hash,
    );
    if (!isPasswordMatch) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_CREDENTIALS',
        error: 'INVALID_CREDENTIALS',
      });
    }

    await this.userRepository.update(user.id as string, {
      last_login_at: new Date(),
    });

    const workspaceMemberships = await this.workspaceMemberRepo.findByUser(
      user.id as string,
    );
    const projectMemberships = await this.projectMemberRepo.findByUser(
      user.id as string,
    );

    const wp: Record<string, number> = {};
    const pp: Record<string, number> = {};

    for (const wm of workspaceMemberships) {
      const role = await this.roleRepo.findById(wm.roleId);
      if (role?.permissions) {
        wp[wm.workspaceId] = permissionsToBitmask(role.permissions);
      }
    }

    for (const pm of projectMemberships) {
      const role = await this.roleRepo.findById(pm.roleId);
      if (role?.permissions) {
        pp[pm.projectId] = permissionsToBitmask(role.permissions);
      }
    }

    const payload = {
      userId: user.id as string,
      email: user.email,
      roles: [
        user.global_role !== undefined &&
        user.global_role !== null &&
        user.global_role !== ''
          ? user.global_role
          : 'user',
      ],
      wp,
      pp,
    };

    const secret = this.configService.getJwtSecret() || 'secret';
    const expiresIn = this.configService.getJwtExpirationTime() || '1h';

    const token = this.jwtTokenService.createToken(payload, secret, expiresIn);

    const refreshSecret =
      this.configService.getJwtRefreshSecret() || 'refresh_secret';
    const refreshExpiresIn =
      this.configService.getJwtRefreshExpirationTime() || '7d';
    const refreshToken = this.jwtTokenService.createToken(
      payload,
      refreshSecret,
      refreshExpiresIn,
    );

    return { token, refreshToken };
  }
}
