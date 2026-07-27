import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project, ProjectType } from '@/domain/model/project';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class CreateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly groupRepository: IGroupRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    groupId: string,
    key: string,
    name: string,
    projectType?: string,
    description?: string,
    logoPublicId?: string,
    leadId?: string,
  ): Promise<Project> {
    const group = await this.groupRepository.findById(groupId);
    if (!group) {
      this.exceptionsService.notFoundException({
        message: 'group.error.NOT_FOUND',
      });
    }

    const workspaceId = group.workspaceId;

    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_FOUND',
      });
    }
    const callerMember = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!callerMember) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    const callerRole = await this.roleRepository.findById(callerMember.roleId);
    if (!callerRole || !callerRole.permissions.includes('project:create')) {
      this.exceptionsService.forbiddenException({
        message: 'project.error.FORBIDDEN_CREATE',
      });
    }

    const existingProject = await this.projectRepository.findByKey(
      workspaceId,
      key,
    );
    if (existingProject) {
      this.exceptionsService.badRequestException({
        message: 'project.error.KEY_EXISTS',
      });
    }

    const project = new Project();
    project.workspaceId = workspaceId;
    project.groupId = groupId;
    project.key = key.toUpperCase();
    project.name = name;
    project.projectType = projectType as ProjectType;
    project.description = description;
    project.logoPublicId = logoPublicId;
    project.leadId = leadId ?? userId;
    const savedProject = await this.projectRepository.insert(project);
    return savedProject;
  }
}
