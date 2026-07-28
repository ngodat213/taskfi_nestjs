import { Prisma } from '@prisma/client';

import { Media } from '@/domain/model/media';

export class MediaMapper {
  static toDomain(raw: Prisma.MediaGetPayload<Record<string, never>>): Media {
    const m = new Media();
    m.id = raw.id;
    m.publicId = raw.publicId;
    m.url = raw.url;
    m.originalName = raw.originalName ?? undefined;
    m.resourceType = raw.resourceType;
    m.format = raw.format ?? undefined;
    m.width = raw.width ?? undefined;
    m.height = raw.height ?? undefined;
    m.bytes = raw.bytes;
    m.duration = raw.duration ?? undefined;
    m.folder = raw.folder ?? undefined;
    m.uploadedBy = raw.uploaderId;
    m.status = (raw.status as 'PENDING' | 'USED') ?? 'USED';
    m.createdAt = raw.createdAt;
    m.updatedAt = raw.updatedAt;
    return m;
  }
}
