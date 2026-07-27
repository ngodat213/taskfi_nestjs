import { IException } from '@/domain/exceptions/exceptions.interface';
import {
  IssueTypeConfig,
  LinkTypeConfig,
  PriorityConfig,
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
            priorities?: PriorityConfig[];
            linkTypes?: LinkTypeConfig[];
          }
        | undefined;
      config.statuses =
        configValue?.statuses && configValue.statuses.length > 0
          ? configValue.statuses
          : [
              {
                id: 'st_1',
                key: 'TODO',
                no: 1,
                name: 'To Do',
                category: 'TODO',
                color: '#64748b',
                isDefault: true,
              },
              {
                id: 'st_2',
                key: 'IN_PROGRESS',
                no: 2,
                name: 'In Progress',
                category: 'IN_PROGRESS',
                color: '#3b82f6',
                isDefault: false,
              },
              {
                id: 'st_3',
                key: 'IN_REVIEW',
                no: 3,
                name: 'In Review',
                category: 'IN_PROGRESS',
                color: '#f59e0b',
                isDefault: false,
              },
              {
                id: 'st_4',
                key: 'DONE',
                no: 4,
                name: 'Done',
                category: 'DONE',
                color: '#10b981',
                isDefault: false,
              },
            ];
      config.issueTypes =
        configValue?.issueTypes && configValue.issueTypes.length > 0
          ? configValue.issueTypes
          : [
              {
                id: 'it_1',
                key: 'epic',
                no: 1,
                name: 'Epic',
                icon: 'lightning',
                isDefault: false,
              },
              {
                id: 'it_2',
                key: 'story',
                no: 2,
                name: 'Story',
                icon: 'bookmark',
                isDefault: true,
              },
              {
                id: 'it_3',
                key: 'task',
                no: 3,
                name: 'Task',
                icon: 'check-square',
                isDefault: false,
              },
              {
                id: 'it_4',
                key: 'bug',
                no: 4,
                name: 'Bug',
                icon: 'bug',
                isDefault: false,
              },
              {
                id: 'it_5',
                key: 'subtask',
                no: 5,
                name: 'Subtask',
                icon: 'arrow-down-right',
                isSubtask: true,
                isDefault: false,
              },
            ];
      config.priorities =
        configValue?.priorities && configValue.priorities.length > 0
          ? configValue.priorities
          : [
              {
                id: 'pr_1',
                key: 'critical',
                no: 1,
                name: 'Critical',
                color: '#ef4444',
                icon: 'warning-circle',
              },
              {
                id: 'pr_2',
                key: 'high',
                no: 2,
                name: 'High',
                color: '#f97316',
                icon: 'caret-up',
              },
              {
                id: 'pr_3',
                key: 'medium',
                no: 3,
                name: 'Medium',
                color: '#f59e0b',
                icon: 'equals',
                isDefault: true,
              },
              {
                id: 'pr_4',
                key: 'low',
                no: 4,
                name: 'Low',
                color: '#3b82f6',
                icon: 'caret-down',
              },
            ];
      config.linkTypes =
        configValue?.linkTypes && configValue.linkTypes.length > 0
          ? configValue.linkTypes
          : [
              {
                type: 'blocks',
                inverseType: 'is_blocked_by',
                inwardLabel: 'is blocked by',
                outwardLabel: 'blocks',
              },
              {
                type: 'relates_to',
                inverseType: 'relates_to',
                inwardLabel: 'relates to',
                outwardLabel: 'relates to',
              },
              {
                type: 'causes',
                inverseType: 'is_caused_by',
                inwardLabel: 'is caused by',
                outwardLabel: 'causes',
              },
              {
                type: 'duplicates',
                inverseType: 'is_duplicated_by',
                inwardLabel: 'is duplicated by',
                outwardLabel: 'duplicates',
              },
            ];
    }

    return config;
  }
}
