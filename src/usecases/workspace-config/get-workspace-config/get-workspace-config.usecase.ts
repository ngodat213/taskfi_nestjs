import { IException } from '@/domain/exceptions/exceptions.interface';
import {
  IssueTypeConfig,
  StatusConfig,
  WorkspaceConfig,
} from '@/domain/model/workspace-config';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class GetWorkspaceConfigUseCase {
  constructor(
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(userId: string, workspaceId: string): Promise<WorkspaceConfig> {
    const member = await this.workspaceMemberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );

    if (!member) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.FORBIDDEN',
      });
    }

    let config =
      await this.workspaceConfigRepository.findByWorkspaceId(workspaceId);

    if (!config) {
      // Return default config if none exists
      config = new WorkspaceConfig();
      config.workspaceId = workspaceId;
      config.statuses = this.getDefaultStatuses();
      config.issueTypes = this.getDefaultIssueTypes();
    }

    return config;
  }

  private getDefaultStatuses(): StatusConfig[] {
    return [
      { name: 'To Do', category: 'TODO', color: '#6B7280' },
      { name: 'In Progress', category: 'IN_PROGRESS', color: '#3B82F6' },
      { name: 'Done', category: 'DONE', color: '#10B981' },
    ];
  }

  private getDefaultIssueTypes(): IssueTypeConfig[] {
    return [
      { name: 'Task', icon: 'mdi-check-circle' },
      { name: 'Bug', icon: 'mdi-bug' },
      { name: 'Story', icon: 'mdi-book' },
    ];
  }
}
