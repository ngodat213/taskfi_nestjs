import { Injectable, NotFoundException } from '@nestjs/common';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class DeleteIssueUseCase {
  constructor(private readonly issueRepository: IIssueRepository) {}

  async execute(id: string): Promise<void> {
    const issue = await this.issueRepository.findById(id);
    if (!issue) {
      throw new NotFoundException('issue.error.NOT_FOUND');
    }
    await this.issueRepository.delete(id);
  }
}
