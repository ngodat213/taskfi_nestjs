import { IException } from '@/domain/exceptions/exceptions.interface';
import { Media } from '@/domain/model/media';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IFile, IUploadService } from '@/domain/services/upload.interface';

export class UploadImageUseCase {
  constructor(
    private readonly uploadService: IUploadService,
    private readonly mediaRepository: IMediaRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(file: IFile, userId: string): Promise<Media> {
    if (file === undefined || file === null) {
      this.exceptionsService.badRequestException({
        message: 'media.error.FILE_REQUIRED',
      });
    }

    try {
      const response = await this.uploadService.uploadImage(file);

      const media = new Media();
      media.url = response.url;
      media.publicId = response.publicId;
      media.resourceType = response.resourceType;
      media.format = response.format;
      media.width = response.width;
      media.height = response.height;
      media.bytes = response.bytes;
      media.duration = response.duration;
      media.folder = response.folder;
      media.status = 'PENDING';
      media.uploadedBy = userId;

      return await this.mediaRepository.create(media);
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[UploadImageUseCase Error]:', errorMsg, error);
      this.exceptionsService.badRequestException({
        message: `media.error.UPLOAD_FAILED`,
        detail: errorMsg,
      });
    }
  }
}
