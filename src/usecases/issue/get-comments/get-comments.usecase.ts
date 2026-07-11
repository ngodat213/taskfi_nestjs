import { Injectable, NotFoundException } from '@nestjs/common';

import { Comment } from '@/domain/model/comment';
import { ICommentRepository } from '@/domain/repositories/commentRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class GetCommentsUseCases {
  constructor(
    private readonly commentRepository: ICommentRepository,
    private readonly issueRepository: IIssueRepository,
  ) {}

  async execute(issueId: string): Promise<Comment[]> {
    const issue = await this.issueRepository.findById(issueId);
    if (!issue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }

    return await this.commentRepository.findByIssueId(issueId);
  }
}
