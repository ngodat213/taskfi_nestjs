import { Injectable, NotFoundException } from '@nestjs/common';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { Issue } from '@/domain/model/issue';

@Injectable()
export class GetIssueUseCase {
  constructor(private readonly issueRepository: IIssueRepository) {}

  async execute(id: string): Promise<Issue> {
    const issue = await this.issueRepository.findById(id);
    if (!issue) {
      throw new NotFoundException(`Issue with ID ${id} not found`);
    }
    return issue;
  }
}
