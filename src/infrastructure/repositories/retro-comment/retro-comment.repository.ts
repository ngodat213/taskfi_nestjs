import { HydratedDocument, Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { RetroComment } from '@/domain/model/retro-comment';
import { IRetroCommentRepository } from '@/domain/repositories/retroCommentRepository.interface';
import { RetroCommentEntity } from '@/infrastructure/schemas/retro-comment.schema';
import { UserEntity } from '@/infrastructure/schemas/user.schema';

@Injectable()
export class RetroCommentRepositoryImpl implements IRetroCommentRepository {
  constructor(
    @InjectModel(RetroCommentEntity.name)
    private readonly retroCommentModel: Model<RetroCommentEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<RetroCommentEntity>): RetroComment {
    const comment = new RetroComment();
    comment.id = entity._id.toString();
    comment.itemId =
      entity.item_id !== null && entity.item_id !== undefined
        ? entity.item_id.toString()
        : '';
    comment.content = entity.content;

    if (
      entity.author_id !== null &&
      entity.author_id !== undefined &&
      typeof entity.author_id === 'object' &&
      '_id' in entity.author_id
    ) {
      const userEntity = entity.author_id as unknown as UserEntity & {
        _id: Types.ObjectId;
      };
      comment.authorId = userEntity._id.toString();
      comment.author = {
        id: userEntity._id.toString(),
        email: userEntity.email,
        username: userEntity.username,
        full_name: userEntity.full_name,
        display_name: userEntity.display_name,
        avatarPublicId: userEntity.avatar_public_id,
      };
    } else {
      const unpopulatedId = entity.author_id as unknown as Types.ObjectId;
      comment.authorId = unpopulatedId?.toString() ?? '';
    }

    comment.createdAt = entity.get('createdAt') as Date;
    comment.updatedAt = entity.get('updatedAt') as Date;
    return comment;
  }

  async create(comment: RetroComment): Promise<RetroComment> {
    const created = new this.retroCommentModel({
      item_id: new Types.ObjectId(comment.itemId),
      content: comment.content,
      author_id: new Types.ObjectId(comment.authorId),
    });
    const saved = await created.save();
    await saved.populate('author_id');
    return this.toDomain(saved);
  }

  async findByItemId(itemId: string): Promise<RetroComment[]> {
    if (!Types.ObjectId.isValid(itemId)) {
      return [];
    }
    const comments = await this.retroCommentModel
      .find({ item_id: new Types.ObjectId(itemId) })
      .populate('author_id')
      .sort({ createdAt: 1 })
      .exec();
    return comments.map((c) => this.toDomain(c));
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      return;
    }
    await this.retroCommentModel.findByIdAndDelete(id).exec();
  }
}
