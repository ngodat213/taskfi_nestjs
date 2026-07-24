import { Issue } from '@/domain/model/issue';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

export class GetIssueChildrenUseCase {
  constructor(private readonly issueRepository: IIssueRepository) {}

  async execute(issueId: string): Promise<Issue[]> {
    return this.issueRepository.findChildrenByIssueId(issueId);
  }
}
