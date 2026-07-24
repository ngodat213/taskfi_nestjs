import { Media } from '@/domain/model/media';

export interface IMediaRepository {
  create(media: Media): Promise<Media>;
  updateStatusByPublicId(
    publicId: string,
    status: 'PENDING' | 'USED',
  ): Promise<void>;
  findPendingBeforeDate(date: Date): Promise<Media[]>;
  findByPublicId(publicId: string): Promise<Media | null>;
  deleteById(id: string): Promise<void>;
}
