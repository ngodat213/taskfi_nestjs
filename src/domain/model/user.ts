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
  avatar_url?: string;
  job_title?: string;
  department?: string;
  timezone?: string;
  locale?: string;
  mfa_enabled?: boolean;
  mfa_secret?: string;
  status?: string;
  preferences?: Record<string, unknown>;
  global_role?: string;
  fcm_tokens?: string[];
  last_login_at?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
