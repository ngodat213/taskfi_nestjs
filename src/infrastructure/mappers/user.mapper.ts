import { Prisma } from '@prisma/client';

import { User, UserStatus } from '@/domain/model/user';

export class UserMapper {
  static toDomain(raw: Prisma.UserGetPayload<Record<string, never>>): User {
    const user = new User();
    user.id = raw.id;
    user.team_id = raw.teamId ?? undefined;
    user.username = raw.username ?? undefined;
    user.email = raw.email;
    user.password_hash = raw.passwordHash ?? undefined;
    user.is_email_verified = raw.isEmailVerified;
    user.sso_provider = raw.ssoProvider ?? undefined;
    user.sso_id = raw.ssoId ?? undefined;
    user.full_name = raw.fullName ?? undefined;
    user.display_name = raw.displayName ?? undefined;
    user.avatarPublicId = raw.avatarPublicId ?? undefined;
    user.job_title = raw.jobTitle ?? undefined;
    user.department = raw.department ?? undefined;
    user.timezone = raw.timezone ?? undefined;
    user.locale = raw.locale ?? undefined;
    user.mfa_enabled = raw.mfaEnabled;
    user.mfa_secret = raw.mfaSecret ?? undefined;
    user.status = (raw.status as UserStatus) ?? 'active';
    user.preferences =
      (raw.preferences as Record<string, unknown>) ?? undefined;
    user.global_role = raw.globalRole ?? undefined;
    user.fcm_tokens = (raw.fcmTokens as unknown as string[]) ?? undefined;
    user.last_login_at = raw.lastLoginAt ?? undefined;
    user.createdAt = raw.createdAt;
    user.updatedAt = raw.updatedAt;
    user.deletedAt = raw.deletedAt ?? undefined;
    return user;
  }
}
