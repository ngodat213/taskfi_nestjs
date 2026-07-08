import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Media } from '@/domain/model/media';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import {
  MediaEntity,
  MediaDocument,
} from '@/infrastructure/schemas/media.schema';

@Injectable()
export class MediaRepository implements IMediaRepository {
  constructor(
    @InjectModel(MediaEntity.name)
    private readonly mediaModel: Model<MediaDocument>,
  ) {}

  private toDomain(doc: MediaDocument): Media {
    const media = new Media();
    media.id = doc._id.toString();
    media.url = doc.url;
    media.publicId = doc.public_id;
    media.status = doc.status;
    media.userId = doc.user_id.toString();
    media.createdAt = doc.createdAt;
    media.updatedAt = doc.updatedAt;
    return media;
  }

  async create(media: Media): Promise<Media> {
    const createdMedia = new this.mediaModel({
      url: media.url,
      public_id: media.publicId,
      status: media.status,
      user_id: media.userId,
    });
    const saved = await createdMedia.save();
    return this.toDomain(saved);
  }

  async updateStatusByUrl(
    url: string,
    status: 'PENDING' | 'USED',
  ): Promise<void> {
    await this.mediaModel.updateOne({ url }, { status }).exec();
  }

  async findPendingBeforeDate(date: Date): Promise<Media[]> {
    const docs = await this.mediaModel
      .find({ status: 'PENDING', createdAt: { $lt: date } })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async deleteById(id: string): Promise<void> {
    await this.mediaModel.deleteOne({ _id: id }).exec();
  }
}
