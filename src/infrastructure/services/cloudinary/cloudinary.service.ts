import {
  UploadApiErrorResponse,
  UploadApiResponse,
  v2 as cloudinary,
} from 'cloudinary';
import * as streamifier from 'streamifier';

import { Injectable } from '@nestjs/common';

import { UploadConstants } from '@/domain/constants/upload.constants';
import {
  IFile,
  IUploadResponse,
  IUploadService,
} from '@/domain/services/upload.interface';
import { EnvironmentConfigService } from '@/infrastructure/config/environment-config/environment-config.service';

@Injectable()
export class CloudinaryService implements IUploadService {
  constructor(private readonly configService: EnvironmentConfigService) {
    cloudinary.config({
      cloud_name: this.configService.getCloudinaryCloudName(),
      api_key: this.configService.getCloudinaryApiKey(),
      api_secret: this.configService.getCloudinaryApiSecret(),
    });
  }

  async uploadImage(file: IFile, folder?: string): Promise<IUploadResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder ?? UploadConstants.DEFAULT_FOLDER,
          resource_type: 'auto',
          use_filename: true,
          unique_filename: true,
          filename_override: file.originalname,
        },
        (
          error: UploadApiErrorResponse | undefined,
          result: UploadApiResponse | undefined,
        ) => {
          if (error) {
            console.error('[Cloudinary SDK Error]:', error);
            return reject(
              new Error(
                `Cloudinary Error (${error.http_code ?? 400}): ${error.message}`,
              ),
            );
          }
          if (!result) {
            return reject(
              new Error('Upload result is undefined from Cloudinary'),
            );
          }
          const ext = file.originalname
            ? file.originalname.split('.').pop()
            : 'raw';
          resolve({
            publicId: result.public_id,
            url: result.secure_url,
            originalName: result.original_filename || file.originalname,
            resourceType: result.resource_type,
            format: result.format || ext || 'raw',
            width: result.width ?? 0,
            height: result.height ?? 0,
            bytes: result.bytes,
            duration: (result as UploadApiResponse & { duration?: number })
              .duration,
            folder: (result as UploadApiResponse & { folder?: string }).folder,
          });
        },
      );
      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
  }

  async deleteImage(publicId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      void cloudinary.uploader.destroy(publicId, (error: Error | undefined) => {
        if (error) {
          return reject(new Error(error.message));
        }
        resolve();
      });
    });
  }
}
