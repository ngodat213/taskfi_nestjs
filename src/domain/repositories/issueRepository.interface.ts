import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';

export interface IIssueRepository {
  create(issue: Issue): Promise<Issue>;
  findById(id: string): Promise<Issue | null>;
  findIssueWithProjectAndConfig(id: string): Promise<{
    issue: Issue;
    project: Project;
    config: WorkspaceConfig;
  } | null>;
  findByProjectId(
    projectId: string,
    skip: number,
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
  ): Promise<{ data: Issue[]; total: number }>;
  findChildrenByIssueId(issueId: string): Promise<Issue[]>;
  getStatistics(
    projectId: string,
    filters?: {
      search?: string;
      teamId?: string;
      assigneeId?: string;
      reporterId?: string;
      userId?: string;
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
  addLink(
    sourceIssueId: string,
    targetIssueId: string,
    type: string,
  ): Promise<void>;
  removeLink(sourceIssueId: string, targetIssueId: string): Promise<void>;
  delete(id: string): Promise<void>;
}
