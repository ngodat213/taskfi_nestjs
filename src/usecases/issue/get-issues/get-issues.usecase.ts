import { Injectable } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';

@Injectable()
export class GetIssuesUseCase {
  constructor(private readonly issueRepository: IIssueRepository) {}

  async execute(
    projectId: string,
    page: number,
    limit: number,
    filters?: {
      search?: string;
      teamId?: string;
      assigneeId?: string;
      reporterId?: string;
      userId?: string;
      type?: string;
      status?: string;
      priority?: string;
      hasParent?: boolean;
      childType?: string;
      parentType?: string;
    },
  ): Promise<{
    data: Issue[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const { data, total } = await this.issueRepository.findByProjectId(
      projectId,
      skip,
      limit,
      filters,
    );

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
