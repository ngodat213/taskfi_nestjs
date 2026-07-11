import { Injectable, NotFoundException } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class GetIssueUseCase {
  constructor(private readonly issueRepository: IIssueRepository) {}

  async execute(id: string): Promise<Issue> {
    const issue = await this.issueRepository.findById(id);
    if (!issue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }
    return issue;
  }
}
