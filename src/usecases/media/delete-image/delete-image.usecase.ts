import { IUploadService } from '@/domain/services/upload.interface';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class DeleteImageUseCase {
  constructor(
    private readonly uploadService: IUploadService,
    private readonly mediaRepository: IMediaRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(publicId: string, userId: string): Promise<void> {
    if (!publicId) {
      this.exceptionsService.badRequestException({
        message: 'media.error.PUBLIC_ID_REQUIRED',
      });
    }

    const media = await this.mediaRepository.findByPublicId(publicId);
    if (!media) {
      this.exceptionsService.notFoundException({
        message: 'media.error.NOT_FOUND',
      });
      return;
    }

    if (media.uploadedBy !== userId) {
      this.exceptionsService.forbiddenException({
        message: 'media.error.FORBIDDEN_DELETE',
      });
      return;
    }

    try {
      await this.uploadService.deleteImage(publicId);
      await this.mediaRepository.deleteById(media.id);
    } catch (error: unknown) {
      this.exceptionsService.internalServerErrorException({
        message: 'media.error.DELETE_FAILED',
      });
      throw error;
    }
  }
}
