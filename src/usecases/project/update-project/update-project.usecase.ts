import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project, ProjectType } from '@/domain/model/project';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';

export class UpdateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    projectId: string,
    name?: string,
    projectType?: string,
    description?: string,
    logoPublicId?: string,
    leadId?: string,
    teamIds?: string[],
  ): Promise<Project> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      this.exceptionsService.notFoundException({
        message: 'project.error.NOT_FOUND',
      });
      throw new Error();
    }

    if (name !== undefined && name !== null && name !== '') {
      project.name = name;
    }
    if (
      projectType !== undefined &&
      projectType !== null &&
      projectType !== ''
    ) {
      project.projectType = projectType as ProjectType;
    }
    if (leadId !== undefined && leadId !== null && leadId !== '') {
      project.leadId = leadId;
    }
    if (teamIds) {
      project.teamIds = teamIds;
    }
    if (description !== undefined) {
      project.description = description;
    }
    if (logoPublicId !== undefined) {
      project.logoPublicId = logoPublicId;
    }

    const updatedProject = await this.projectRepository.update(project);
    return updatedProject;
  }
}
