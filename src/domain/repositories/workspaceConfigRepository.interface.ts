import { WorkspaceConfig } from '@/domain/model/workspace-config';

export interface IWorkspaceConfigRepository {
  findByWorkspaceId(workspaceId: string): Promise<WorkspaceConfig | null>;
  createOrUpdate(
    workspaceId: string,
    config: Partial<WorkspaceConfig>,
  ): Promise<WorkspaceConfig>;
}
