import { IException } from '@/domain/exceptions/exceptions.interface';
import { Media } from '@/domain/model/media';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IFile, IUploadService } from '@/domain/services/upload.interface';
import { UploadImageUseCase } from '@/usecases/media/upload-image/upload-image.usecase';

describe('UploadImageUseCase', () => {
  let useCase: UploadImageUseCase;
  let uploadServiceMock: jest.Mocked<IUploadService>;
  let mediaRepoMock: jest.Mocked<IMediaRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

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

    exceptionsServiceMock = {
      badRequestException: jest.fn(),
      internalServerErrorException: jest.fn(),
      forbiddenException: jest.fn(),
      UnauthorizedException: jest.fn(),
      notFoundException: jest.fn(),
      unauthorizedException: jest.fn(),
    } as unknown as jest.Mocked<IException>;

    useCase = new UploadImageUseCase(
      uploadServiceMock,
      mediaRepoMock,
      exceptionsServiceMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully upload an image and save it to the repository', async () => {
    // Arrange
    const userId = 'user1';
    const mockFile = { buffer: Buffer.from('test') } as IFile;
    const uploadResponse = {
      url: 'http://example.com/img.png',
      publicId: 'pub_img',
      resourceType: 'image',
      format: 'png',
      width: 100,
      height: 100,
      bytes: 1024,
    };

    uploadServiceMock.uploadImage.mockResolvedValue(uploadResponse);

    const savedMedia = new Media();
    savedMedia.id = 'media1';
    savedMedia.url = uploadResponse.url;
    savedMedia.publicId = uploadResponse.publicId;
    savedMedia.status = 'PENDING';
    savedMedia.uploadedBy = userId;

    mediaRepoMock.create.mockResolvedValue(savedMedia);

    // Act
    const result = await useCase.execute(mockFile, userId);

    // Assert
    expect(result).toBeDefined();
    expect(result.id).toBe('media1');
    expect(result.url).toBe(uploadResponse.url);

    expect(uploadServiceMock.uploadImage).toHaveBeenCalledTimes(1);
    expect(uploadServiceMock.uploadImage).toHaveBeenCalledWith(mockFile);

    expect(mediaRepoMock.create).toHaveBeenCalledTimes(1);
    const createdMedia = mediaRepoMock.create.mock.calls[0][0];
    expect(createdMedia.url).toBe(uploadResponse.url);
    expect(createdMedia.publicId).toBe(uploadResponse.publicId);
    expect(createdMedia.status).toBe('PENDING');
    expect(createdMedia.uploadedBy).toBe(userId);
  });

  it('should throw BadRequestException if file is undefined', async () => {
    // Arrange
    const userId = 'user1';

    // Mock exceptionsService to actually throw an error to halt execution (simulating real behavior)
    exceptionsServiceMock.badRequestException.mockImplementation(() => {
      throw new Error('media.error.FILE_REQUIRED');
    });

    // Act & Assert
    await expect(
      useCase.execute(undefined as unknown as IFile, userId),
    ).rejects.toThrow('media.error.FILE_REQUIRED');

    expect(exceptionsServiceMock.badRequestException).toHaveBeenCalledTimes(1);
    expect(exceptionsServiceMock.badRequestException).toHaveBeenCalledWith({
      message: 'media.error.FILE_REQUIRED',
    });
    expect(uploadServiceMock.uploadImage).not.toHaveBeenCalled();
    expect(mediaRepoMock.create).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException if uploadService fails', async () => {
    // Arrange
    const userId = 'user1';
    const mockFile = { buffer: Buffer.from('test') } as IFile;

    const error = new Error('Upload server down');
    uploadServiceMock.uploadImage.mockRejectedValue(error);

    exceptionsServiceMock.badRequestException.mockImplementation(() => {
      throw new Error('media.error.UPLOAD_FAILED');
    });

    // Act & Assert
    await expect(useCase.execute(mockFile, userId)).rejects.toThrow(
      'media.error.UPLOAD_FAILED',
    );

    expect(uploadServiceMock.uploadImage).toHaveBeenCalledTimes(1);
    expect(exceptionsServiceMock.badRequestException).toHaveBeenCalledTimes(1);
    expect(exceptionsServiceMock.badRequestException).toHaveBeenCalledWith({
      message: 'media.error.UPLOAD_FAILED',
      detail: 'Upload server down',
    });
    expect(mediaRepoMock.create).not.toHaveBeenCalled();
  });
});
