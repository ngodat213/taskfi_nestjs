import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = unknown>(
    err: unknown,
    user: unknown,
    _info: unknown,
    _context: ExecutionContext,
    _status?: unknown,
  ): TUser {
    if (err !== null || typeof user !== 'object' || user === null) {
      throw err instanceof Error
        ? err
        : new UnauthorizedException('auth.error.UNAUTHORIZED');
    }
    return user as TUser;
  }
}
