import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class DeleteWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
    private readonly roleRepository: IRoleRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
  ) {}

  async execute(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findById(workspaceId);

    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_FOUND',
      });
    }

    const member = await this.workspaceMemberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!member) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.FORBIDDEN_DELETE',
      });
    }

    const role = await this.roleRepository.findById(member.roleId);
    if (!role || !role.permissions.includes('workspace:delete')) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.FORBIDDEN_DELETE',
      });
    }

    await this.workspaceRepository.deleteById(workspaceId);
  }
}
