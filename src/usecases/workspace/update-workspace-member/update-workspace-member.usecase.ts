import { IException } from '@/domain/exceptions/exceptions.interface';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class UpdateWorkspaceMemberUseCase {
  constructor(
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    userId: string,
    data: Partial<WorkspaceMember>,
  ): Promise<WorkspaceMember> {
    const member = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!member) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    const updated = await this.memberRepository.update(
      workspaceId,
      userId,
      data,
    );
    if (!updated) {
      this.exceptionsService.badRequestException({
        message: 'workspace.error.UPDATE_FAILED',
      });
    }

    return updated!;
  }
}
