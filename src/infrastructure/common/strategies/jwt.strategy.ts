import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { TokenBlacklistRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist.repository';
import { EnvironmentConfigService } from '@/infrastructure/config/environment-config/environment-config.service';

interface JwtPayload {
  sub?: string;
  userId?: string;
  email: string;
  exp?: number;
  iat?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: EnvironmentConfigService,
    private readonly tokenBlacklistRepository: TokenBlacklistRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getJwtSecret(),
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    payload: JwtPayload,
  ): Promise<{
    id: string;
    email: string;
    exp?: number;
    token?: string;
  }> {
    const userId =
      payload.sub !== undefined && payload.sub !== null && payload.sub !== ''
        ? payload.sub
        : payload.userId;

    if (
      payload === null ||
      payload === undefined ||
      userId === null ||
      userId === undefined ||
      userId === ''
    ) {
      throw new UnauthorizedException('auth.error.INVALID_TOKEN');
    }

    // Extract raw token from Authorization header
    let token: string | undefined = undefined;
    const authHeader = req.headers.authorization;
    if (authHeader !== null && authHeader !== undefined && authHeader !== '') {
      token = authHeader.replace('Bearer ', '');

      const isBlacklisted =
        await this.tokenBlacklistRepository.isBlacklisted(token);
      if (isBlacklisted) {
        throw new UnauthorizedException('auth.error.TOKEN_BLACKLISTED');
      }
    }

    return {
      id: userId,
      email: payload.email,
      exp: payload.exp,
      token,
    };
  }
}
