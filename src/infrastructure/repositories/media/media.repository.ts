import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Media } from '@/domain/model/media';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import {
  MediaAsset,
  MediaAssetDocument,
} from '@/infrastructure/schemas/media.schema';

@Injectable()
export class MediaRepository implements IMediaRepository {
  constructor(
    @InjectModel(MediaAsset.name)
    private readonly mediaModel: Model<MediaAssetDocument>,
  ) {}

  private toDomain(doc: MediaAssetDocument): Media {
    const media = new Media();
    media.id = doc._id.toString();
    media.publicId = doc.publicId;
    media.url = doc.url;
    media.originalName = doc.originalName;
    media.resourceType = doc.resourceType;
    media.format = doc.format ?? 'raw';
    media.width = doc.width ?? 0;
    media.height = doc.height ?? 0;
    media.bytes = doc.bytes;
    media.duration = doc.duration;
    media.folder = doc.folder;
    media.uploadedBy = doc.uploadedBy.toString();
    media.status = doc.status;
    media.createdAt = doc.createdAt;
    media.updatedAt = doc.updatedAt;
    return media;
  }

  async create(media: Media): Promise<Media> {
    const createdMedia = new this.mediaModel({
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
      uploadedBy: media.uploadedBy,
      status: media.status,
    });
    const saved = await createdMedia.save();
    return this.toDomain(saved);
  }

  async updateStatusByPublicId(
    publicId: string,
    status: 'PENDING' | 'USED',
  ): Promise<void> {
    await this.mediaModel.updateOne({ publicId }, { status }).exec();
  }

  async findPendingBeforeDate(date: Date): Promise<Media[]> {
    const docs = await this.mediaModel
      .find({ status: 'PENDING', createdAt: { $lt: date } })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByPublicId(publicId: string): Promise<Media | null> {
    const doc = await this.mediaModel.findOne({ publicId }).exec();
    return doc ? this.toDomain(doc) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.mediaModel.deleteOne({ _id: id }).exec();
  }
}
