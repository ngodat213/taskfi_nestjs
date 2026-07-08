import { Media } from '@/domain/model/media';

export interface IMediaRepository {
  create(media: Media): Promise<Media>;
  updateStatusByUrl(url: string, status: 'PENDING' | 'USED'): Promise<void>;
  findPendingBeforeDate(date: Date): Promise<Media[]>;
  deleteById(id: string): Promise<void>;
}
