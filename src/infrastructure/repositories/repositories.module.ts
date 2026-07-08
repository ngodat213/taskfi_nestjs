import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserEntity, UserSchema } from '@/infrastructure/schemas/user.schema';
import { UserRepository } from '@/infrastructure/repositories/user/user.repository';
import {
  TokenBlacklistEntity,
  TokenBlacklistSchema,
} from '@/infrastructure/schemas/token-blacklist.schema';
import { TokenBlacklistRepository } from '@/infrastructure/repositories/token-blacklist/token-blacklist.repository';
import { OtpEntity, OtpSchema } from '@/infrastructure/schemas/otp.schema';
import { OtpRepository } from '@/infrastructure/repositories/otp/otp.repository';
import {
  WorkspaceEntity,
  WorkspaceSchema,
} from '@/infrastructure/schemas/workspace.schema';
import { WorkspaceRepository } from '@/infrastructure/repositories/workspace/workspace.repository';
import { TeamEntity, TeamSchema } from '@/infrastructure/schemas/team.schema';
import {
  MediaEntity,
  MediaSchema,
} from '@/infrastructure/schemas/media.schema';
import { TeamRepository } from '@/infrastructure/repositories/team/team.repository';
import { MediaRepository } from '@/infrastructure/repositories/media/media.repository';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: UserEntity.name, schema: UserSchema }]),
    MongooseModule.forFeature([
      { name: TokenBlacklistEntity.name, schema: TokenBlacklistSchema },
    ]),
    MongooseModule.forFeature([{ name: OtpEntity.name, schema: OtpSchema }]),
    MongooseModule.forFeature([
      { name: WorkspaceEntity.name, schema: WorkspaceSchema },
    ]),
    MongooseModule.forFeature([
      { name: TeamEntity.name, schema: TeamSchema },
      { name: MediaEntity.name, schema: MediaSchema },
    ]),
  ],
  providers: [
    UserRepository,
    TokenBlacklistRepository,
    OtpRepository,
    WorkspaceRepository,
    TeamRepository,
    MediaRepository,
  ],
  exports: [
    UserRepository,
    TokenBlacklistRepository,
    OtpRepository,
    WorkspaceRepository,
    TeamRepository,
    MediaRepository,
  ],
})
export class RepositoriesModule {}
