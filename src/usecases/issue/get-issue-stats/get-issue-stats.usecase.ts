import { Inject, Injectable } from '@nestjs/common';

import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class GetIssueStatsUseCase {
  constructor(
    @Inject('IIssueRepository')
    private readonly issueRepository: IIssueRepository,
  ) {}

  async execute(
    projectId: string,
    filters?: {
      search?: string;
      teamId?: string;
      assigneeId?: string;
      reporterId?: string;
      type?: string;
      status?: string;
      priority?: string;
    },
  ): Promise<{
    types: { [key: string]: number };
    statuses: { [key: string]: number };
    priorities: { [key: string]: number };
  }> {
    return this.issueRepository.getStatistics(projectId, filters);
  }
}
