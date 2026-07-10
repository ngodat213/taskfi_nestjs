import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { UpdateWorkspaceDto } from '@/infrastructure/controllers/workspace/dto/request/update-workspace.dto';
import { Workspace } from '@/domain/model/workspace';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class UpdateWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
    private readonly roleRepository: IRoleRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
  ) {}

  async execute(
    userId: string,
    workspaceId: string,
    data: UpdateWorkspaceDto,
  ): Promise<Workspace> {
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
        message: 'workspace.error.FORBIDDEN_UPDATE',
      });
    }

    const role = await this.roleRepository.findById(member.roleId);
    if (!role || !role.permissions.includes('workspace:update')) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.FORBIDDEN_UPDATE',
      });
    }

    if (data.name !== undefined) {
      workspace.name = data.name;
    }

    if (data.description !== undefined) {
      workspace.description = data.description;
    }

    if (data.logoUrl !== undefined) {
      workspace.logoUrl = data.logoUrl;
    }

    const updated = await this.workspaceRepository.update(workspace);
    return updated;
  }
}
