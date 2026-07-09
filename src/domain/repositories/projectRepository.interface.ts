import { Project } from '@/domain/model/project';

export interface IProjectRepository {
  insert(project: Project): Promise<Project>;
  findByWorkspaceId(workspaceId: string): Promise<Project[]>;
  findByGroupId(groupId: string): Promise<Project[]>;
  findWithPagination(
    groupId: string,
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Project[]; total: number }>;
  findById(id: string): Promise<Project | null>;
  findByKey(workspaceId: string, key: string): Promise<Project | null>;
  update(project: Project): Promise<Project>;
  deleteById(id: string): Promise<boolean>;
  incrementIssueCount(projectId: string): Promise<number>;
}
