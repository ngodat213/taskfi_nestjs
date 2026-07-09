import { IException } from '@/domain/exceptions/exceptions.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class DeleteRoleUseCase {
  constructor(
    private readonly roleRepository: IRoleRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    roleId: string,
    workspaceId: string,
    userId: string,
  ): Promise<void> {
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
        message: 'You do not have permission to delete roles',
      });
    }

    const targetRole = await this.roleRepository.findById(roleId);
    if (!targetRole || targetRole.workspaceId !== workspaceId) {
      this.exceptionsService.notFoundException({ message: 'Role not found' });
    }

    if (targetRole.name === 'Owner') {
      this.exceptionsService.forbiddenException({
        message: 'Cannot delete the Owner role',
      });
    }

    const membersWithRole = await this.memberRepository.findByRole(roleId);
    if (membersWithRole.length > 0) {
      this.exceptionsService.badRequestException({
        message: 'Cannot delete role because it is assigned to members',
      });
    }

    await this.roleRepository.deleteById(roleId);
  }
}
