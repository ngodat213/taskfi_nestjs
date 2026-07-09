import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { UploadImageUseCase } from '@/usecases/media/upload-image/upload-image.usecase';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { Request, Inject } from '@nestjs/common';
import { UploadResponseDto } from '@/infrastructure/controllers/upload/dto/upload.dto';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { IFile } from '@/domain/services/upload.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/auth-response.dto';

@ApiTags('Uploads')
@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(
    @Inject(UsecasesProxyModule.UPLOAD_IMAGE_PROXY)
    private readonly uploadImageUseCase: UploadImageUseCase,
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

    // Allow basic image validations here if needed (size, mimetype)
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('media.error.INVALID_FILE_TYPE');
    }

    try {
      const response = await this.uploadImageUseCase.execute(file, req.user.id);
      return {
        url: response.url,
        publicId: response.publicId,
      };
    } catch (error: unknown) {
      throw new BadRequestException(
        'Image upload failed: ' +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  }
}
