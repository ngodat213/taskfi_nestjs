import { IException } from '@/domain/exceptions/exceptions.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class DeleteWorkspaceMemberUseCase {
  constructor(
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(workspaceId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!member) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    const deleted = await this.memberRepository.deleteByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!deleted) {
      this.exceptionsService.badRequestException({
        message: 'workspace.error.DELETE_FAILED',
      });
    }
  }
}
