import { IException } from '@/domain/exceptions/exceptions.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class InviteWorkspaceMemberUseCase {
  constructor(
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly userRepository: IUserRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    inviterId: string,
    email: string,
    roleId: string,
  ): Promise<WorkspaceMember> {
    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'Workspace not found',
      });
    }

    const callerMember = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      inviterId,
    );
    if (!callerMember) {
      this.exceptionsService.forbiddenException({
        message: 'You are not a member of this workspace',
      });
    }

    const callerRole = await this.roleRepository.findById(callerMember.roleId);
    if (!callerRole || !callerRole.permissions.includes('workspace:invite')) {
      this.exceptionsService.forbiddenException({
        message: 'You do not have permission to invite members',
      });
    }

    const role = await this.roleRepository.findById(roleId);
    if (!role || role.workspaceId !== workspaceId) {
      this.exceptionsService.badRequestException({
        message: 'Invalid role for this workspace',
      });
    }

    const invitedUser = await this.userRepository.findByEmail(email);
    if (!invitedUser) {
      this.exceptionsService.badRequestException({
        message: 'User not found with this email',
      });
    }

    const existingMember = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      invitedUser.id!,
    );
    if (existingMember) {
      this.exceptionsService.badRequestException({
        message: 'User is already a member of this workspace',
      });
    }

    const member = new WorkspaceMember();
    member.workspaceId = workspaceId;
    member.userId = invitedUser.id!;
    member.roleId = roleId;

    const savedMember = await this.memberRepository.insert(member);

    // TODO: Send invitation email
    // await this.mailerService.sendWorkspaceInvitationEmail({
    //   to: email,
    //   workspaceName: workspace!.name,
    //   inviterName: inviter.name,
    //   roleName: role!.name
    // });

    return savedMember;
  }
}
