import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { Workspace } from '@/domain/model/workspace';
import { IssueTypeConfig, StatusConfig } from '@/domain/model/workspace-config';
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
        }
      | undefined;
    const defaultStatuses = configValue?.statuses ?? [];
    const defaultIssueTypes = configValue?.issueTypes ?? [];

    await this.workspaceConfigRepository.createOrUpdate(
      createdWorkspace.id as string,
      {
        statuses: defaultStatuses,
        issueTypes: defaultIssueTypes,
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
