import { Injectable, NotFoundException } from '@nestjs/common';

import { Comment } from '@/domain/model/comment';
import { ICommentRepository } from '@/domain/repositories/commentRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class AddCommentUseCases {
  constructor(
    private readonly commentRepository: ICommentRepository,
    private readonly issueRepository: IIssueRepository,
  ) {}

  async execute(
    issueId: string,
    userId: string,
    body: string,
  ): Promise<Comment> {
    const issue = await this.issueRepository.findById(issueId);
    if (!issue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }

    const comment = new Comment();
    comment.issueId = issueId;
    comment.userId = userId;
    comment.body = body;
    return await this.commentRepository.insert(comment);
  }
}
