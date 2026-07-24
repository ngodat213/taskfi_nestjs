import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';
import { IJwtService } from '@/domain/config/jwt.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITokenBlacklistRepository } from '@/domain/repositories/tokenBlacklistRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';
import { permissionsToBitmask } from '@/domain/constants/permissions-mask';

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
        message: 'auth.error.REFRESH_TOKEN_REVOKED',
      });
    }

    try {
      const refreshSecret =
        this.configService.getJwtRefreshSecret() || 'refresh_secret';
      const payload = await this.jwtTokenService.checkToken(
        refreshToken,
        refreshSecret,
      );

      const user = await this.userRepository.findByEmail(payload.email);
      if (!user || user.status !== 'active') {
        throw new Error('auth.error.USER_NOT_FOUND_OR_INACTIVE');
      }

      const workspaceMemberships = await this.workspaceMemberRepo.findByUser(user.id as string);
      const projectMemberships = await this.projectMemberRepo.findByUser(user.id as string);
      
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

      // Optionally, issue a new refresh token (refresh token rotation)
      const refreshExpiresIn =
        this.configService.getJwtRefreshExpirationTime() || '7d';
      const newRefreshToken = this.jwtTokenService.createToken(
        newPayload,
        refreshSecret,
        refreshExpiresIn,
      );

      // If we do rotation, we should blacklist the old one
      const decoded = this.jwtTokenService.decodeToken(refreshToken) as {
        exp?: number;
      };
      if (
        decoded !== null &&
        decoded !== undefined &&
        decoded.exp !== undefined &&
        decoded.exp !== null
      ) {
        await this.tokenBlacklistRepository.insert(
          refreshToken,
          new Date(decoded.exp * 1000),
        );
      }

      return { token, refreshToken: newRefreshToken };
    } catch {
      this.exceptionsService.unauthorizedException({
        message: 'auth.error.INVALID_REFRESH_TOKEN',
      });
    }
  }
}
