import { IUploadService, IFile } from '@/domain/services/upload.interface';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { Media } from '@/domain/model/media';
import { IException } from '@/domain/exceptions/exceptions.interface';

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
      media.status = 'PENDING';
      media.userId = userId;

      return await this.mediaRepository.create(media);
    } catch (error: unknown) {
      this.exceptionsService.badRequestException({
        message: 'media.error.UPLOAD_FAILED',
      });
      throw error; // unreachable due to exceptionsService throwing
    }
  }
}
