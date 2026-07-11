import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { CleanupOrphanedMediaUseCase } from '@/usecases/media/cleanup-orphaned-media/cleanup-orphaned-media.usecase';

@Injectable()
export class MediaCronService {
  private readonly logger = new Logger(MediaCronService.name);

  constructor(
    @Inject(UsecasesProxyModule.CLEANUP_ORPHANED_MEDIA_PROXY)
    private readonly cleanupUseCase: CleanupOrphanedMediaUseCase,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async handleCron(): Promise<void> {
    this.logger.log('Running nightly cron job: Cleanup Orphaned Media');
    await this.cleanupUseCase.execute();
  }
}
