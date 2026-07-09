import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class CreateRoleUseCase {
  constructor(
    private readonly roleRepository: IRoleRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    name: string,
    description: string,
    permissions: string[],
    userId: string,
  ): Promise<Role> {
    if (!name || name.trim() === '') {
      this.exceptionsService.badRequestException({
        message: 'Role name cannot be empty',
      });
    }

    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'Workspace not found',
      });
    }

    const member = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!member) {
      this.exceptionsService.forbiddenException({
        message: 'You are not a member of this workspace',
      });
    }

    const userRole = await this.roleRepository.findById(member.roleId);
    if (!userRole || !userRole.permissions.includes('workspace:update')) {
      this.exceptionsService.forbiddenException({
        message: 'You do not have permission to create roles',
      });
    }

    const existingRole = await this.roleRepository.findByName(
      workspaceId,
      name,
    );
    if (existingRole) {
      this.exceptionsService.badRequestException({
        message: 'Role name already exists in this workspace',
      });
    }

    const newRole = new Role();
    newRole.workspaceId = workspaceId;
    newRole.name = name;
    newRole.description = description;
    newRole.permissions = permissions;

    return await this.roleRepository.insert(newRole);
  }
}
