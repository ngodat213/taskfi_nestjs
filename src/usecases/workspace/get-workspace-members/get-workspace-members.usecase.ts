import { IException } from '@/domain/exceptions/exceptions.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { WorkspaceMemberResponseDto } from '@/infrastructure/controllers/workspace/dto/response/workspace-member-response.dto';
import { PaginationDto } from '@/common/dto/pagination.dto';

export class GetWorkspaceMembersUseCase {
  constructor(
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly userRepository: IUserRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    userId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<PaginationDto<WorkspaceMemberResponseDto>> {
    const callerMember = await this.memberRepository.findByWorkspaceAndUser(
      workspaceId,
      userId,
    );
    if (!callerMember) {
      this.exceptionsService.forbiddenException({
        message: 'workspace.error.NOT_MEMBER',
      });
    }

    const { data: members, total } =
      await this.memberRepository.findWithPagination(
        workspaceId,
        page,
        limit,
        search,
      );

    const userIds = members.map((m) => m.userId);
    const users = await this.userRepository.findByIds(userIds);

    const roles = await this.roleRepository.findByWorkspaceId(workspaceId);

    const mappedMembers = members.map((member) => {
      const user = users.find((u) => u.id === member.userId);
      const role = roles.find((r) => r.id === member.roleId);

      return {
        id: member.id ?? '',
        workspaceId: member.workspaceId,
        userId: member.userId,
        roleId: member.roleId,
        username: user?.username ?? 'Unknown',
        email: user?.email ?? 'Unknown',
        roleName: role?.name ?? 'Unknown',
        createdAt: member.createdAt ?? new Date(),
      };
    });

    const totalPages = Math.ceil(total / limit);

    return new PaginationDto<WorkspaceMemberResponseDto>({
      data: mappedMembers,
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  }
}
