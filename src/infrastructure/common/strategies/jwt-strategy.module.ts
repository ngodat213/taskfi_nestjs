import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';

import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { JwtStrategy } from '@/infrastructure/common/strategies/jwt.strategy';
import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';

@Module({
  imports: [PassportModule, RepositoriesModule, EnvironmentConfigModule],
  providers: [JwtStrategy, JwtAuthGuard],
  exports: [JwtStrategy, JwtAuthGuard],
})
export class JwtStrategyModule {}
