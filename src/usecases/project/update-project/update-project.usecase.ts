import { IException } from '@/domain/exceptions/exceptions.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { Project } from '@/domain/model/project';

export class UpdateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    projectId: string,
    name?: string,
    projectType?: string,
    leadId?: string,
    teamIds?: string[],
  ): Promise<Project> {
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
          'You do not have permission to update projects in this workspace',
      });
    }

    if (name !== undefined && name !== null && name !== '') {
      project.name = name;
    }
    if (
      projectType !== undefined &&
      projectType !== null &&
      projectType !== ''
    ) {
      project.projectType = projectType;
    }
    if (leadId !== undefined && leadId !== null && leadId !== '') {
      project.leadId = leadId;
    }
    if (teamIds) {
      project.teamIds = teamIds;
    }

    const updatedProject = await this.projectRepository.update(project);
    return updatedProject;
  }
}
