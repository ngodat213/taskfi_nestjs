import { Issue } from '@/domain/model/issue';

export interface IIssueRepository {
  create(issue: Issue): Promise<Issue>;
  findById(id: string): Promise<Issue | null>;
  findByProjectId(
    projectId: string,
    skip: number,
    limit: number,
    filters?: {
      search?: string;
      teamId?: string;
      assigneeId?: string;
      reporterId?: string;
      type?: string;
      status?: string;
      priority?: string;
    },
  ): Promise<{ data: Issue[]; total: number }>;
  getStatistics(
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
  }>;
  update(id: string, issue: Partial<Issue>): Promise<Issue | null>;
  delete(id: string): Promise<void>;
}
