import { IException } from '@/domain/exceptions/exceptions.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { Project } from '@/domain/model/project';

export class CreateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    workspaceId: string,
    key: string,
    name: string,
    projectType?: string,
  ): Promise<Project> {
    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'Workspace not found',
      });
    }

    const callerMember = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!callerMember) {
      this.exceptionsService.forbiddenException({
        message: 'You are not a member of this workspace',
      });
    }

    const callerRole = await this.roleRepository.findById(callerMember.roleId);
    if (!callerRole || !callerRole.permissions.includes('workspace:update')) {
      this.exceptionsService.forbiddenException({
        message:
          'You do not have permission to create projects in this workspace',
      });
    }

    const existingProject = await this.projectRepository.findByKey(
      workspaceId,
      key,
    );
    if (existingProject) {
      this.exceptionsService.badRequestException({
        message: 'A project with this key already exists in the workspace',
      });
    }

    const project = new Project();
    project.workspaceId = workspaceId;
    project.key = key.toUpperCase();
    project.name = name;
    project.projectType = projectType;
    project.leadId = userId;
    const savedProject = await this.projectRepository.insert(project);
    return savedProject;
  }
}
