import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { UpdateWorkspaceConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/update-workspace-config.dto';

export class UpdateWorkspaceConfigUseCase {
  constructor(
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    workspaceId: string,
    data: UpdateWorkspaceConfigDto,
  ): Promise<WorkspaceConfig> {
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

    const configData: Partial<WorkspaceConfig> = {};
    if (data.statuses !== undefined) {
      configData.statuses = data.statuses;
    }
    if (data.issueTypes !== undefined) {
      configData.issueTypes = data.issueTypes;
    }

    return await this.workspaceConfigRepository.createOrUpdate(
      workspaceId,
      configData,
    );
  }
}
