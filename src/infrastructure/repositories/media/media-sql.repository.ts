import { Injectable } from '@nestjs/common';

import { Media } from '@/domain/model/media';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { MediaMapper } from '@/infrastructure/mappers/media.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class MediaSqlRepository implements IMediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(media: Media): Promise<Media> {
    const created = await this.prisma.media.create({
      data: {
        publicId: media.publicId,
        url: media.url,
        originalName: media.originalName,
        resourceType: media.resourceType,
        format: media.format,
        width: media.width,
        height: media.height,
        bytes: media.bytes,
        duration: media.duration,
        folder: media.folder,
        uploaderId: media.uploadedBy,
        status: media.status ?? 'USED',
      },
    });
    return MediaMapper.toDomain(created);
  }

  async updateStatusByPublicId(
    publicId: string,
    status: 'PENDING' | 'USED',
  ): Promise<void> {
    await this.prisma.media.updateMany({
      where: { publicId },
      data: { status },
    });
  }

  async findPendingBeforeDate(date: Date): Promise<Media[]> {
    const list = await this.prisma.media.findMany({
      where: {
        status: 'PENDING',
        createdAt: { lt: date },
      },
    });
    return list.map((m) => MediaMapper.toDomain(m));
  }

  async findByPublicId(publicId: string): Promise<Media | null> {
    const item = await this.prisma.media.findUnique({
      where: { publicId },
    });
    return item ? MediaMapper.toDomain(item) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.media.delete({
      where: { id },
    });
  }
}
