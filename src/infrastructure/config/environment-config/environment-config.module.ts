import { Module } from '@nestjs/common';

import { EnvironmentConfigService } from '@/infrastructure/config/environment-config/environment-config.service';

@Module({
  providers: [EnvironmentConfigService],
  exports: [EnvironmentConfigService],
})
export class EnvironmentConfigModule {}
