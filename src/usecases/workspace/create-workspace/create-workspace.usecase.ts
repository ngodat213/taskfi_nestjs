import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { Workspace } from '@/domain/model/workspace';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class CreateWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
    private readonly mediaRepository: IMediaRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
  ) {}

  async execute(
    name: string,
    ownerId: string,
    logoUrl?: string,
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
    workspace.logoUrl = logoUrl;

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
      'role:create',
      'role:update',
      'role:delete',
      'group:create',
      'group:update',
      'group:delete',
      'department:create',
      'department:update',
      'department:delete',
      'employmentType:create',
      'employmentType:update',
      'employmentType:delete',
      'team:create',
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

    if (logoUrl !== undefined && logoUrl !== null && logoUrl.trim() !== '') {
      await this.mediaRepository.updateStatusByUrl(logoUrl, 'USED');
    }

    return createdWorkspace;
  }
}
