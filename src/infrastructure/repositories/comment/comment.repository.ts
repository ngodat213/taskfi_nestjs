import { HydratedDocument, Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Comment } from '@/domain/model/comment';
import { ICommentRepository } from '@/domain/repositories/commentRepository.interface';
import { CommentEntity } from '@/infrastructure/schemas/comment.schema';

@Injectable()
export class CommentRepository implements ICommentRepository {
  constructor(
    @InjectModel(CommentEntity.name)
    private readonly commentModel: Model<CommentEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<CommentEntity>): Comment {
    const comment = new Comment();
    comment.id = entity._id.toString();
    comment.issueId = entity.issue_id.toString();
    comment.userId = entity.user_id.toString();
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
    return this.toDomain(saved);
  }

  async findByIssueId(issueId: string): Promise<Comment[]> {
    const comments = await this.commentModel
      .find({ issue_id: issueId })
      .sort({ createdAt: 1 })
      .exec();
    return comments.map((c) => this.toDomain(c));
  }
}
