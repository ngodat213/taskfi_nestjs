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
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    const userRole = await this.roleRepository.findById(member.roleId);
    if (!userRole || !userRole.permissions.includes('workspace:update')) {
      this.exceptionsService.forbiddenException({
        message: 'role.error.FORBIDDEN_DELETE',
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
        message: 'role.error.CANNOT_DELETE_OWNER',
      });
    }

    const membersWithRole = await this.memberRepository.findByRole(roleId);
    if (membersWithRole.length > 0) {
      this.exceptionsService.badRequestException({
        message: 'role.error.ROLE_IN_USE',
      });
    }

    await this.roleRepository.deleteById(roleId);
  }
}
