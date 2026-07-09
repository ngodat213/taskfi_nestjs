import { IException } from '@/domain/exceptions/exceptions.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';

export class DeleteProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(userId: string, projectId: string): Promise<void> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      this.exceptionsService.notFoundException({
        message: 'Project not found',
      });
      throw new Error();
    }

    const callerMember = await this.memberRepository.findByWorkspaceAndUser(
      project.workspaceId,
      userId,
    );
    if (!callerMember) {
      this.exceptionsService.forbiddenException({
        message: 'You are not a member of this workspace',
      });
      throw new Error();
    }

    const callerRole = await this.roleRepository.findById(callerMember.roleId);
    if (!callerRole || !callerRole.permissions.includes('workspace:update')) {
      this.exceptionsService.forbiddenException({
        message:
          'You do not have permission to delete projects in this workspace',
      });
    }

    await this.projectRepository.deleteById(projectId);
  }
}
