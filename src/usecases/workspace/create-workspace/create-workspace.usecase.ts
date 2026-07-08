import { Workspace } from '@/domain/model/workspace';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IMediaRepository } from '@/domain/repositories/mediaRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class CreateWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
    private readonly mediaRepository: IMediaRepository,
  ) {}

  async execute(
    name: string,
    ownerId: string,
    logoUrl?: string,
  ): Promise<Workspace> {
    if (!name || name.trim() === '') {
      this.exceptionsService.badRequestException({
        message: 'workspace.error.NAME_REQUIRED',
      });
    }

    const workspace = new Workspace();
    workspace.name = name.trim();
    workspace.ownerId = ownerId;
    workspace.logoUrl = logoUrl;

    const createdWorkspace = await this.workspaceRepository.insert(workspace);

    if (logoUrl !== undefined && logoUrl !== null && logoUrl.trim() !== '') {
      await this.mediaRepository.updateStatusByUrl(logoUrl, 'USED');
    }

    return createdWorkspace;
  }
}
