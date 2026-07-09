import { IException } from '@/domain/exceptions/exceptions.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IProjectMemberRepository } from '@/domain/repositories/projectMemberRepository.interface';
import { ProjectMember } from '@/domain/model/project-member';

export class AddProjectMemberUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly projectMemberRepository: IProjectMemberRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
    private readonly userRepository: IUserRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    projectId: string,
    inviterId: string,
    email: string,
    roleId: string,
  ): Promise<ProjectMember> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      this.exceptionsService.notFoundException({
        message: 'project.error.NOT_FOUND',
      });
      throw new Error();
    }

    const callerWorkspaceMember =
      await this.workspaceMemberRepository.findByWorkspaceAndUser(
        project.workspaceId,
        inviterId,
      );
    if (!callerWorkspaceMember) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.NOT_MEMBER',
      });
      throw new Error();
    }

    const callerWorkspaceRole = await this.roleRepository.findById(
      callerWorkspaceMember.roleId,
    );

    let hasPermission = false;
    if (
      callerWorkspaceRole?.permissions.includes('workspace:update') ??
      false
    ) {
      hasPermission = true;
    } else {
      const callerProjectMember =
        await this.projectMemberRepository.findByProjectAndUser(
          projectId,
          inviterId,
        );
      if (callerProjectMember) {
        const callerProjectRole = await this.roleRepository.findById(
          callerProjectMember.roleId,
        );
        if (
          (callerProjectRole?.permissions.includes('project:update') ??
            false) ||
          (callerProjectRole?.permissions.includes('project:invite') ?? false)
        ) {
          hasPermission = true;
        }
      }
    }

    if (!hasPermission) {
      this.exceptionsService.forbiddenException({
        message: 'project.error.FORBIDDEN_INVITE',
      });
      throw new Error();
    }

    const role = await this.roleRepository.findById(roleId);
    if (
      !role ||
      role.workspaceId !== project.workspaceId ||
      role.scope !== 'project'
    ) {
      this.exceptionsService.badRequestException({
        message: 'role.error.INVALID_PROJECT_ROLE',
      });
      throw new Error();
    }

    const invitedUser = await this.userRepository.findByEmail(email);
    if (!invitedUser) {
      this.exceptionsService.badRequestException({
        message: 'user.error.NOT_FOUND',
      });
      throw new Error();
    }

    const invitedWorkspaceMember =
      await this.workspaceMemberRepository.findByWorkspaceAndUser(
        project.workspaceId,
        invitedUser.id!,
      );
    if (!invitedWorkspaceMember) {
      this.exceptionsService.badRequestException({
        message: 'project.error.USER_NOT_IN_WORKSPACE',
      });
      throw new Error();
    }

    const existingProjectMember =
      await this.projectMemberRepository.findByProjectAndUser(
        projectId,
        invitedUser.id!,
      );
    if (existingProjectMember) {
      this.exceptionsService.badRequestException({
        message: 'project.error.USER_ALREADY_MEMBER',
      });
      throw new Error();
    }

    const member = new ProjectMember();
    member.projectId = projectId;
    member.userId = invitedUser.id!;
    member.roleId = roleId;

    return await this.projectMemberRepository.insert(member);
  }
}
