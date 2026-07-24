import { Logger } from '@nestjs/common';

import { Media } from '@/domain/model/media';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IUploadService } from '@/domain/services/upload.interface';
import { CleanupOrphanedMediaUseCase } from '@/usecases/media/cleanup-orphaned-media/cleanup-orphaned-media.usecase';

describe('CleanupOrphanedMediaUseCase', () => {
  let useCase: CleanupOrphanedMediaUseCase;
  let uploadServiceMock: jest.Mocked<IUploadService>;
  let mediaRepoMock: jest.Mocked<IMediaRepository>;

  beforeEach(() => {
    uploadServiceMock = {
      uploadImage: jest.fn(),
      deleteImage: jest.fn(),
    };

    mediaRepoMock = {
      create: jest.fn(),
      findPendingBeforeDate: jest.fn(),
      updateStatusByPublicId: jest.fn(),
      deleteById: jest.fn(),
      findByPublicId: jest.fn(),
    };

    useCase = new CleanupOrphanedMediaUseCase(uploadServiceMock, mediaRepoMock);

    // Suppress logger output during tests
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should not delete anything if no orphaned media are found', async () => {
    // Arrange
    mediaRepoMock.findPendingBeforeDate.mockResolvedValue([]);

    // Act
    await useCase.execute();

    // Assert
    expect(mediaRepoMock.findPendingBeforeDate).toHaveBeenCalledTimes(1);
    expect(mediaRepoMock.findPendingBeforeDate).toHaveBeenCalledWith(
      expect.any(Date),
    );

    expect(uploadServiceMock.deleteImage).not.toHaveBeenCalled();
    expect(mediaRepoMock.deleteById).not.toHaveBeenCalled();
  });

  it('should successfully delete orphaned media files', async () => {
    // Arrange
    const orphanedMedia1 = new Media();
    orphanedMedia1.id = 'media1';
    orphanedMedia1.publicId = 'pub1';
    orphanedMedia1.url = 'url1';

    const orphanedMedia2 = new Media();
    orphanedMedia2.id = 'media2';
    orphanedMedia2.publicId = 'pub2';
    orphanedMedia2.url = 'url2';

    mediaRepoMock.findPendingBeforeDate.mockResolvedValue([
      orphanedMedia1,
      orphanedMedia2,
    ]);
    uploadServiceMock.deleteImage.mockResolvedValue(); // success

    // Act
    await useCase.execute();

    // Assert
    expect(mediaRepoMock.findPendingBeforeDate).toHaveBeenCalledTimes(1);
    expect(mediaRepoMock.findPendingBeforeDate).toHaveBeenCalledWith(
      expect.any(Date),
    );

    // Verify deletions
    expect(uploadServiceMock.deleteImage).toHaveBeenCalledTimes(2);
    expect(uploadServiceMock.deleteImage).toHaveBeenCalledWith('pub1');
    expect(uploadServiceMock.deleteImage).toHaveBeenCalledWith('pub2');

    expect(mediaRepoMock.deleteById).toHaveBeenCalledTimes(2);
    expect(mediaRepoMock.deleteById).toHaveBeenCalledWith('media1');
    expect(mediaRepoMock.deleteById).toHaveBeenCalledWith('media2');
  });

  it('should continue deleting remaining media if one deletion fails', async () => {
    // Arrange
    const orphanedMedia1 = new Media();
    orphanedMedia1.id = 'media1';
    orphanedMedia1.publicId = 'pub1';

    const orphanedMedia2 = new Media();
    orphanedMedia2.id = 'media2';
    orphanedMedia2.publicId = 'pub2';

    mediaRepoMock.findPendingBeforeDate.mockResolvedValue([
      orphanedMedia1,
      orphanedMedia2,
    ]);

    // Fail first one, succeed second one
    uploadServiceMock.deleteImage.mockRejectedValueOnce(
      new Error('Deletion failed'),
    );
    uploadServiceMock.deleteImage.mockResolvedValueOnce();

    // Act
    await useCase.execute();

    // Assert
    expect(uploadServiceMock.deleteImage).toHaveBeenCalledTimes(2);
    expect(uploadServiceMock.deleteImage).toHaveBeenCalledWith('pub1');
    expect(uploadServiceMock.deleteImage).toHaveBeenCalledWith('pub2');

    // First one failed to delete from third-party, so it shouldn't be deleted from repo
    expect(mediaRepoMock.deleteById).toHaveBeenCalledTimes(1);
    expect(mediaRepoMock.deleteById).toHaveBeenCalledWith('media2');
    expect(mediaRepoMock.deleteById).not.toHaveBeenCalledWith('media1');
  });
});
