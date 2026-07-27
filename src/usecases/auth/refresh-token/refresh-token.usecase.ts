import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService, IJwtServicePayload } from '@/domain/config/jwt.interface';
import { permissionsToBitmask } from '@/domain/constants/permissions-mask';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';

export class RefreshTokenUseCases {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenBlacklistRepository: ITokenBlacklistRepository,
    private readonly jwtTokenService: IJwtService,
    private readonly configService: IEnvironmentConfigService,
    private readonly exceptionsService: IException,
    private readonly workspaceMemberRepo: WorkspaceMemberRepository,
    private readonly projectMemberRepo: ProjectMemberRepository,
    private readonly roleRepo: RoleRepository,
  ) {}

  async execute(
    refreshToken: string,
  ): Promise<{ token: string; refreshToken: string }> {
    if (!refreshToken) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.REFRESH_TOKEN_MISSING',
      });
    }

    const isBlacklisted =
      await this.tokenBlacklistRepository.isBlacklisted(refreshToken);
    if (isBlacklisted) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.TOKEN_REUSE_DETECTED',
      });
    }

    let payload: IJwtServicePayload | undefined;
    const refreshSecret =
      this.configService.getJwtRefreshSecret() || 'refresh_secret';

    try {
      payload = await this.jwtTokenService.checkToken(
        refreshToken,
        refreshSecret,
      );
    } catch {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_REFRESH_TOKEN',
      });
    }

    if (
      payload === undefined ||
      typeof payload.email !== 'string' ||
      payload.email === ''
    ) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_REFRESH_TOKEN',
      });
    }

    const email = payload.email;
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.USER_NOT_FOUND',
      });
    }

    if (
      user.status === 'suspended' ||
      user.status === 'banned' ||
      user.status === 'blocked'
    ) {
      // Security Mitigation: Blacklist current token if account is suspended/blocked
      const decoded = this.jwtTokenService.decodeToken(refreshToken) as {
        exp?: number;
      };
      if (typeof decoded?.exp === 'number') {
        await this.tokenBlacklistRepository.insert(
          refreshToken,
          new Date(decoded.exp * 1000),
        );
      }

      this.exceptionsService.forbiddenException({
        message: 'auth.error.ACCOUNT_SUSPENDED',
      });
    }

    if (user.status !== 'active') {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.USER_NOT_FOUND_OR_INACTIVE',
      });
    }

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

    const newPayload = {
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
    const token = this.jwtTokenService.createToken(
      newPayload,
      secret,
      expiresIn,
    );

    const refreshExpiresIn =
      this.configService.getJwtRefreshExpirationTime() || '7d';
    const newRefreshToken = this.jwtTokenService.createToken(
      newPayload,
      refreshSecret,
      refreshExpiresIn,
    );

    // Blacklist the old refresh token (Token Rotation)
    const decoded = this.jwtTokenService.decodeToken(refreshToken) as {
      exp?: number;
    };
    if (typeof decoded?.exp === 'number') {
      await this.tokenBlacklistRepository.insert(
        refreshToken,
        new Date(decoded.exp * 1000),
      );
    }

    return { token, refreshToken: newRefreshToken };
  }
}
