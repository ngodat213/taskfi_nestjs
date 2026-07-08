export interface ITokenBlacklistRepository {
  insert(token: string, expiresAt: Date): Promise<void>;
  isBlacklisted(token: string): Promise<boolean>;
}
