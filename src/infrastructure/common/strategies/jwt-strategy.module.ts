import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from '@/infrastructure/common/strategies/jwt.strategy';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';
import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';

@Module({
  imports: [PassportModule, RepositoriesModule, EnvironmentConfigModule],
  providers: [JwtStrategy, JwtAuthGuard],
  exports: [JwtStrategy, JwtAuthGuard],
})
export class JwtStrategyModule {}
