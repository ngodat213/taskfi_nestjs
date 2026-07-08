import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class DeleteWorkspaceUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_FOUND',
      });
    }

    if (workspace.ownerId !== userId) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.FORBIDDEN_DELETE',
      });
    }

    await this.workspaceRepository.deleteById(workspaceId);
  }
}
