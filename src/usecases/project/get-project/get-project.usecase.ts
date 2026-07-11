import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project } from '@/domain/model/project';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';

export class GetProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(userId: string, projectId: string): Promise<Project> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      this.exceptionsService.notFoundException({
        message: 'project.error.NOT_FOUND',
      });
      throw new Error();
    }

    const callerMember = await this.memberRepository.findByWorkspaceAndUser(
      project.workspaceId,
      userId,
    );
    if (!callerMember) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    return project;
  }
}
