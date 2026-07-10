import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import * as path from 'path';
import {
  I18nModule,
  AcceptLanguageResolver,
  HeaderResolver,
} from 'nestjs-i18n';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from '@/infrastructure/controllers/auth/auth.controller';
import { WorkspaceController } from '@/infrastructure/controllers/workspace/workspace.controller';
import { WorkspaceConfigController } from '@/infrastructure/controllers/workspace-config/workspace-config.controller';
import { GroupController } from '@/infrastructure/controllers/group/group.controller';
import { ProjectController } from '@/infrastructure/controllers/project/project.controller';
import { TeamController } from '@/infrastructure/controllers/team/team.controller';
import { UploadController } from '@/infrastructure/controllers/upload/upload.controller';
import { IssueController } from '@/infrastructure/controllers/issue/issue.controller';
import { NotificationController } from '@/infrastructure/controllers/notification/notification.controller';
import { LoggerModule } from '@/infrastructure/logger/logger.module';
import { ExceptionsModule } from '@/infrastructure/exceptions/exceptions.module';
import { RepositoriesModule } from '@/infrastructure/repositories/repositories.module';
import { CloudinaryModule } from '@/infrastructure/services/cloudinary/cloudinary.module';
import { MediaCronService } from '@/infrastructure/cron/media-cron.service';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { JwtStrategyModule } from '@/infrastructure/common/strategies/jwt-strategy.module';
import { RedisCacheModule } from '@/infrastructure/cache/redis-cache.module';

@Module({
  imports: [
    LoggerModule,
    ExceptionsModule,
    RepositoriesModule,
    CloudinaryModule,
    UsecasesProxyModule.register(),
    ScheduleModule.forRoot(),
    RedisCacheModule,
    JwtStrategyModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV ?? 'development'}`,
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
      resolvers: [AcceptLanguageResolver, new HeaderResolver(['x-lang'])],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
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
    WorkspaceConfigController,
    GroupController,
    ProjectController,
    TeamController,
    UploadController,
    IssueController,
    NotificationController,
  ],
  providers: [MediaCronService],
})
export class AppModule {}
