import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { Workspace } from '@/domain/model/workspace';
import {
  IssueTypeConfig,
  LinkTypeConfig,
  PriorityConfig,
  StatusConfig,
} from '@/domain/model/workspace-config';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class CreateWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
    private readonly mediaRepository: IMediaRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly systemConfigRepository: ISystemConfigRepository,
  ) {}

  async execute(
    name: string,
    ownerId: string,
    logoPublicId?: string,
    description?: string,
  ): Promise<Workspace> {
    if (!name || name.trim() === '') {
      this.exceptionsService.badRequestException({
        message: 'workspace.error.NAME_REQUIRED',
      });
    }

    const workspace = new Workspace();
    workspace.name = name.trim();
    workspace.ownerId = ownerId;
    workspace.description = description;
    workspace.logoPublicId = logoPublicId;

    const createdWorkspace = await this.workspaceRepository.insert(workspace);

    // Create Owner Role
    const ownerRole = new Role();
    ownerRole.workspaceId = createdWorkspace.id as string;
    ownerRole.name = 'Owner';
    ownerRole.description = 'System generated owner role';
    ownerRole.permissions = [
      'workspace:update',
      'workspace:delete',
      'workspace:invite',
      'member:read',
      'role:create',
      'role:read',
      'role:update',
      'role:delete',
      'group:create',
      'group:read',
      'group:update',
      'group:delete',
      'department:create',
      'department:read',
      'department:update',
      'department:delete',
      'employmentType:create',
      'employmentType:read',
      'employmentType:update',
      'employmentType:delete',
      'team:create',
      'team:read',
      'team:update',
      'team:delete',
      'team:assign',
      'project:create',
      'project:update',
      'project:delete',
      'project:invite',
      'task:create',
      'task:update',
      'task:delete',
      'comment:create',
      'comment:delete',
    ];
    const createdRole = await this.roleRepository.insert(ownerRole);

    // Assign Creator to Workspace with Owner Role
    const member = new WorkspaceMember();
    member.workspaceId = createdWorkspace.id as string;
    member.userId = ownerId;
    member.roleId = createdRole.id;
    await this.workspaceMemberRepository.insert(member);

    // Initialize Default Workspace Config from SystemConfig
    const systemConfig =
      await this.systemConfigRepository.findByKey('WORKSPACE_DEFAULTS');

    const configValue = systemConfig?.value as
      | {
          statuses?: StatusConfig[];
          issueTypes?: IssueTypeConfig[];
          priorities?: PriorityConfig[];
          linkTypes?: LinkTypeConfig[];
        }
      | undefined;
    const defaultStatuses =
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
    const defaultIssueTypes =
      configValue?.issueTypes && configValue.issueTypes.length > 0
        ? configValue.issueTypes
        : [
            {
              id: 'it_1',
              key: 'epic',
              no: 1,
              name: 'Epic',
              icon: 'lightning',
              allowedParentTypes: [],
              isDefault: false,
            },
            {
              id: 'it_2',
              key: 'story',
              no: 2,
              name: 'Story',
              icon: 'bookmark',
              allowedParentTypes: ['Epic'],
              isDefault: true,
            },
            {
              id: 'it_3',
              key: 'task',
              no: 3,
              name: 'Task',
              icon: 'check-square',
              allowedParentTypes: ['Epic'],
              isDefault: false,
            },
            {
              id: 'it_4',
              key: 'bug',
              no: 4,
              name: 'Bug',
              icon: 'bug',
              allowedParentTypes: ['Epic'],
              isDefault: false,
            },
            {
              id: 'it_5',
              key: 'subtask',
              no: 5,
              name: 'Subtask',
              icon: 'arrow-down-right',
              allowedParentTypes: ['Story', 'Task', 'Bug'],
              isSubtask: true,
              isDefault: false,
            },
          ];
    const defaultPriorities =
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
    const defaultLinkTypes =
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

    await this.workspaceConfigRepository.createOrUpdate(
      createdWorkspace.id as string,
      {
        statuses: defaultStatuses,
        issueTypes: defaultIssueTypes,
        priorities: defaultPriorities,
        linkTypes: defaultLinkTypes,
      },
    );

    if (
      logoPublicId !== undefined &&
      logoPublicId !== null &&
      logoPublicId.trim() !== ''
    ) {
      await this.mediaRepository.updateStatusByPublicId(logoPublicId, 'USED');
    }

    return createdWorkspace;
  }
}
