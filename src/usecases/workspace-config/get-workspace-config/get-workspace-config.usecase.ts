import { IException } from '@/domain/exceptions/exceptions.interface';
import {
  IssueTypeConfig,
  StatusConfig,
  WorkspaceConfig,
} from '@/domain/model/workspace-config';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class GetWorkspaceConfigUseCase {
  constructor(
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
    private readonly systemConfigRepository: ISystemConfigRepository,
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
      const systemConfig =
        await this.systemConfigRepository.findByKey('WORKSPACE_DEFAULTS');

      config = new WorkspaceConfig();
      config.workspaceId = workspaceId;
      const configValue = systemConfig?.value as
        | {
            statuses?: StatusConfig[];
            issueTypes?: IssueTypeConfig[];
          }
        | undefined;
      config.statuses = configValue?.statuses ?? [];
      config.issueTypes = configValue?.issueTypes ?? [];
    }

    return config;
  }
}
