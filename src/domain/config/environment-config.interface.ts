export interface IEnvironmentConfigService {
  getDatabaseUrl(): string;
  getJwtSecret(): string;
  getJwtExpirationTime(): string;
  getJwtRefreshSecret(): string;
  getJwtRefreshExpirationTime(): string;
  getPort(): number;
  getCloudinaryCloudName(): string;
  getCloudinaryApiKey(): string;
  getCloudinaryApiSecret(): string;
}
