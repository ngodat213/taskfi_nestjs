import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class DeleteWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(workspaceId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findById(workspaceId);

    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_FOUND',
      });
    }

    await this.workspaceRepository.deleteById(workspaceId);
  }
}
