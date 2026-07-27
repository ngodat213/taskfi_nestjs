import {
  BadRequestException,
  Controller,
  Delete,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Inject, Request } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';

import { IFile } from '@/domain/services/upload.interface';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { UploadResponseDto } from '@/infrastructure/controllers/upload/dto/request/upload.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { DeleteImageUseCase } from '@/usecases/media/delete-image/delete-image.usecase';
import { UploadImageUseCase } from '@/usecases/media/upload-image/upload-image.usecase';

@ApiTags('Uploads')
@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(
    @Inject(UsecasesProxyModule.UPLOAD_IMAGE_PROXY)
    private readonly uploadImageUseCase: UploadImageUseCase,
    @Inject(UsecasesProxyModule.DELETE_IMAGE_PROXY)
    private readonly deleteImageUseCase: DeleteImageUseCase,
  ) {}

  // ===========================================================================
  // [POST] /uploads/image
  // Uploads an image file to the server/cloud storage.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Upload an image file',
    responseType: UploadResponseDto,
    responseDesc: 'Image uploaded successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('image')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @UploadedFile() file: IFile,
    @Request() req: RequestWithUser,
  ): Promise<UploadResponseDto> {
    if (file === undefined || file === null) {
      throw new BadRequestException('media.error.FILE_REQUIRED');
    }

    const allowedMimeTypes = [
      'image/',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
      'text/plain',
      'text/csv',
      'text/markdown',
      'text/x-markdown',
      'application/zip',
    ];

    const isAllowedExtension =
      file.originalname !== undefined &&
      file.originalname !== null &&
      /\.(md|markdown)$/i.test(file.originalname);

    const isAllowed =
      isAllowedExtension ||
      allowedMimeTypes.some(
        (type) => file.mimetype.startsWith(type) || file.mimetype === type,
      );

    if (!isAllowed) {
      throw new BadRequestException('media.error.INVALID_FILE_TYPE');
    }

    try {
      const response = await this.uploadImageUseCase.execute(file, req.user.id);
      return {
        url: response.url,
        publicId: response.publicId,
        originalName: response.originalName,
        resourceType: response.resourceType,
        format: response.format ?? 'raw',
        width: response.width ?? 0,
        height: response.height ?? 0,
        bytes: response.bytes,
        duration: response.duration,
        folder: response.folder,
      };
    } catch (error: unknown) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        'Image upload failed: ' +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  }

  // ===========================================================================
  // [DELETE] /uploads/image
  // Deletes an image from the server/cloud storage.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Delete an image file',
    responseDesc: 'Image deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('image')
  async deleteImage(@Query('publicId') publicId: string): Promise<void> {
    if (!publicId) {
      throw new BadRequestException('media.error.PUBLIC_ID_REQUIRED');
    }

    try {
      await this.deleteImageUseCase.execute(publicId);
    } catch (error: unknown) {
      throw new BadRequestException(
        'Image deletion failed: ' +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  }
}
