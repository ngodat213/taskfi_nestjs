import { IException } from '@/domain/exceptions/exceptions.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { Project } from '@/domain/model/project';

export class UpdateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    projectId: string,
    name?: string,
    projectType?: string,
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
