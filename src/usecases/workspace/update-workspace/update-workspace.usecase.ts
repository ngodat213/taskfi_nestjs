import { IException } from '@/domain/exceptions/exceptions.interface';
import { Workspace } from '@/domain/model/workspace';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { UpdateWorkspaceDto } from '@/infrastructure/controllers/workspace/dto/update-workspace/update-workspace.dto';

export class UpdateWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    data: UpdateWorkspaceDto,
  ): Promise<Workspace> {
    const workspace = await this.workspaceRepository.findById(workspaceId);

    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_FOUND',
      });
    }

    if (data.name !== undefined) {
      workspace.name = data.name;
    }

    if (data.description !== undefined) {
      workspace.description = data.description;
    }

    if (data.logoPublicId !== undefined) {
      workspace.logoPublicId = data.logoPublicId;
    }

    const updated = await this.workspaceRepository.update(workspace);
    return updated;
  }
}
