import { HydratedDocument, Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Comment } from '@/domain/model/comment';
import { ICommentRepository } from '@/domain/repositories/commentRepository.interface';
import { CommentEntity } from '@/infrastructure/schemas/comment.schema';
import { UserEntity } from '@/infrastructure/schemas/user.schema';

@Injectable()
export class CommentRepository implements ICommentRepository {
  constructor(
    @InjectModel(CommentEntity.name)
    private readonly commentModel: Model<CommentEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<CommentEntity>): Comment {
    const comment = new Comment();
    comment.id = entity._id.toString();
    comment.issueId = entity.issue_id?.toString() ?? '';

    if (
      entity.user_id !== null &&
      entity.user_id !== undefined &&
      typeof entity.user_id === 'object' &&
      '_id' in entity.user_id
    ) {
      const userEntity = entity.user_id as unknown as UserEntity & {
        _id: Types.ObjectId;
      };
      comment.userId = userEntity._id?.toString() ?? '';
      comment.user = {
        id: userEntity._id?.toString() ?? '',
        email: userEntity.email,
        username: userEntity.username,
        full_name: userEntity.full_name,
        display_name: userEntity.display_name,
        avatarPublicId: userEntity.avatar_public_id,
        job_title: userEntity.job_title,
        department: userEntity.department,
      };
    } else {
      const unpopulatedId = entity.user_id as unknown as Types.ObjectId;
      comment.userId = unpopulatedId?.toString() ?? '';
    }

    comment.body = entity.body;
    comment.createdAt = entity.get('createdAt') as Date;
    comment.updatedAt = entity.get('updatedAt') as Date;
    return comment;
  }

  async insert(comment: Comment): Promise<Comment> {
    const created = new this.commentModel({
      issue_id: comment.issueId,
      user_id: comment.userId,
      body: comment.body,
    });
    const saved = await created.save();
    await saved.populate('user_id');
    return this.toDomain(saved);
  }

  async findByIssueId(issueId: string): Promise<Comment[]> {
    const comments = await this.commentModel
      .find({ issue_id: issueId })
      .populate('user_id')
      .sort({ createdAt: 1 })
      .exec();
    return comments.map((c) => this.toDomain(c));
  }
}
