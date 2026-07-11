import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { IEnvironmentConfigService } from '@/domain/config/environment-config.interface';

@Injectable()
export class EnvironmentConfigService implements IEnvironmentConfigService {
  constructor(private configService: ConfigService) {}

  getDatabaseUrl(): string {
    return this.configService.get<string>('DATABASE_URL') ?? '';
  }

  getJwtSecret(): string {
    return this.configService.get<string>('JWT_SECRET') ?? '';
  }

  getJwtExpirationTime(): string {
    return this.configService.get<string>('JWT_EXPIRATION_TIME') ?? '1h';
  }

  getJwtRefreshSecret(): string {
    return this.configService.get<string>('JWT_REFRESH_SECRET') ?? '';
  }

  getJwtRefreshExpirationTime(): string {
    return (
      this.configService.get<string>('JWT_REFRESH_EXPIRATION_TIME') ?? '7d'
    );
  }

  getCloudinaryCloudName(): string {
    return this.configService.get<string>('CLOUDINARY_CLOUD_NAME') ?? '';
  }

  getCloudinaryApiKey(): string {
    return this.configService.get<string>('CLOUDINARY_API_KEY') ?? '';
  }

  getCloudinaryApiSecret(): string {
    return this.configService.get<string>('CLOUDINARY_API_SECRET') ?? '';
  }

  getPort(): number {
    return this.configService.get<number>('PORT') ?? 3000;
  }
}
