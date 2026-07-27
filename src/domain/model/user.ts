export type UserStatus =
  'active' | 'suspended' | 'pending' | 'blocked' | 'banned';

export class User {
  id?: string;
  team_id?: string;
  username?: string;
  email!: string;
  password_hash?: string;
  is_email_verified?: boolean;
  sso_provider?: string;
  sso_id?: string;
  full_name?: string;
  display_name?: string;
  avatarPublicId?: string;
  job_title?: string;
  department?: string;
  timezone?: string;
  locale?: string;
  mfa_enabled?: boolean;
  mfa_secret?: string;
  status?: UserStatus;
  preferences?: Record<string, unknown>;
  global_role?: string;
  fcm_tokens?: string[];
  phone?: string;
  location?: string;
  tags?: string[];
  last_login_at?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
