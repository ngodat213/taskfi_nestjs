import { IException } from '@/domain/exceptions/exceptions.interface';
import { Role } from '@/domain/model/role';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class UpdateRoleUseCase {
  constructor(
    private readonly roleRepository: IRoleRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    roleId: string,
    workspaceId: string,
    userId: string,
    data: Partial<Pick<Role, 'name' | 'description' | 'permissions' | 'scope'>>,
  ): Promise<Role> {
    const member = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!member) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    const userRole = await this.roleRepository.findById(member.roleId);
    if (!userRole || !userRole.permissions.includes('workspace:update')) {
      this.exceptionsService.forbiddenException({
        message: 'role.error.FORBIDDEN_UPDATE',
      });
    }

    const targetRole = await this.roleRepository.findById(roleId);
    if (!targetRole || targetRole.workspaceId !== workspaceId) {
      this.exceptionsService.notFoundException({
        message: 'role.error.NOT_FOUND',
      });
    }

    if (targetRole.name === 'Owner') {
      this.exceptionsService.forbiddenException({
        message: 'role.error.CANNOT_MODIFY_OWNER',
      });
    }

    if (typeof data.name === 'string' && data.name !== targetRole.name) {
      const existingRole = await this.roleRepository.findByName(
        workspaceId,
        data.name,
      );
      if (existingRole) {
        this.exceptionsService.badRequestException({
          message: 'role.error.NAME_EXISTS',
        });
      }
      targetRole.name = data.name;
    }

    if (data.description !== undefined) {
      targetRole.description = data.description;
    }

    if (data.permissions !== undefined) {
      targetRole.permissions = data.permissions;
    }

    if (data.scope !== undefined) {
      targetRole.scope = data.scope;
    }

    return await this.roleRepository.update(targetRole);
  }
}
