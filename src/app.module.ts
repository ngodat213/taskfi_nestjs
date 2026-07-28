import * as fs from 'fs';
import {
  AcceptLanguageResolver,
  HeaderResolver,
  I18nModule,
} from 'nestjs-i18n';
import * as path from 'path';

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';

import { JwtStrategyModule } from '@/infrastructure/common/strategies/jwt-strategy.module';
import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';
import { AuthController } from '@/infrastructure/controllers/auth/auth.controller';
import { GroupController } from '@/infrastructure/controllers/group/group.controller';
import { IssueController } from '@/infrastructure/controllers/issue/issue.controller';
import { NotificationController } from '@/infrastructure/controllers/notification/notification.controller';
import { ProjectController } from '@/infrastructure/controllers/project/project.controller';
import { RetroController } from '@/infrastructure/controllers/retro/retro.controller';
import { SystemConfigController } from '@/infrastructure/controllers/system-config/system-config.controller';
import { TeamController } from '@/infrastructure/controllers/team/team.controller';
import { UploadController } from '@/infrastructure/controllers/upload/upload.controller';
import { WorkspaceConfigController } from '@/infrastructure/controllers/workspace-config/workspace-config.controller';
import { WorkspaceController } from '@/infrastructure/controllers/workspace/workspace.controller';
import { MediaCronService } from '@/infrastructure/cron/media-cron.service';
import { ExceptionsModule } from '@/infrastructure/exceptions/exceptions.module';
import { LoggerModule } from '@/infrastructure/logger/logger.module';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';
import { PrismaModule } from '@/infrastructure/services/prisma/prisma.module';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';

const getI18nPath = (): string => {
  const p1 = path.join(__dirname, 'i18n');
  if (fs.existsSync(p1)) return p1;
  const p2 = path.join(__dirname, '../i18n');
  if (fs.existsSync(p2)) return p2;
  return path.join(process.cwd(), 'src/i18n');
};

@Module({
  imports: [
    LoggerModule,
    ExceptionsModule,
    EnvironmentConfigModule,
    RepositoriesModule,
    PrismaModule,
    UsecasesProxyModule.register(),
    ScheduleModule.forRoot(),

    JwtStrategyModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV ?? 'development'}`,
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: getI18nPath(),
        watch: true,
      },
      resolvers: [AcceptLanguageResolver, new HeaderResolver(['x-lang'])],
    }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.get<string>('JWT_SECRET'),
          signOptions: {
            expiresIn: configService.get<string>(
              'JWT_EXPIRES_IN',
            ) as unknown as number,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [
    AuthController,
    WorkspaceController,
    ProjectController,
    TeamController,
    IssueController,
    UploadController,
    WorkspaceConfigController,
    GroupController,
    NotificationController,
    SystemConfigController,
    RetroController,
  ],
  providers: [MediaCronService],
})
export class AppModule {}
