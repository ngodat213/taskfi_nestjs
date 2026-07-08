import { Logger } from '@nestjs/common';

import { IUploadService } from '@/domain/services/upload.interface';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';

export class CleanupOrphanedMediaUseCase {
  private readonly logger = new Logger(CleanupOrphanedMediaUseCase.name);

  constructor(
    private readonly uploadService: IUploadService,
    private readonly mediaRepository: IMediaRepository,
  ) {}

  async execute(): Promise<void> {
    this.logger.log('Starting cleanup of orphaned media files...');

    // Find media older than 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const orphanedMedia =
      await this.mediaRepository.findPendingBeforeDate(twentyFourHoursAgo);

    if (orphanedMedia.length === 0) {
      this.logger.log('No orphaned media found.');
      return;
    }

    this.logger.log(
      `Found ${orphanedMedia.length} orphaned media files. Deleting...`,
    );

    for (const media of orphanedMedia) {
      try {
        await this.uploadService.deleteImage(media.publicId);
        await this.mediaRepository.deleteById(media.id);
        this.logger.log(`Successfully deleted orphaned media: ${media.url}`);
      } catch (error) {
        this.logger.error(
          `Failed to delete orphaned media: ${media.publicId}`,
          error,
        );
      }
    }

    this.logger.log('Cleanup of orphaned media files completed.');
  }
}
