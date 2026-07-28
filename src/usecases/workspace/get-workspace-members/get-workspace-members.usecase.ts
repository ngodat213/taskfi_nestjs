import { PaginationDto } from '@/common/dto/pagination.dto';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { parseMediaAsset } from '@/infrastructure/common/utils/media-asset.util';
import { WorkspaceMemberResponseDto } from '@/infrastructure/controllers/workspace/dto/common/workspace-member-response.dto';

export class GetWorkspaceMembersUseCase {
  constructor(
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly userRepository: IUserRepository,
    private readonly roleRepository: IRoleRepository,
    private readonly departmentRepository: IDepartmentRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    userId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
    roleId?: string,
    departmentId?: string,
    employmentTypeId?: string,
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
        roleId,
        departmentId,
        employmentTypeId,
      );

    const userIds = members.map((m) => m.userId);
    const users = await this.userRepository.findByIds(userIds);

    const [roles, departments] = await Promise.all([
      this.roleRepository.findByWorkspaceId(workspaceId),
      this.departmentRepository.findByWorkspaceId(workspaceId),
    ]);

    const mappedMembers = members.map((member) => {
      const user = users.find((u) => u.id === member.userId);
      const role = roles.find((r) => r.id === member.roleId);
      const dept = departments.find((d) => d.id === member.departmentId);

      const avatar = parseMediaAsset(user?.avatarPublicId, user?.id);

      return {
        id: member.id ?? '',
        workspaceId: member.workspaceId,
        userId: member.userId,
        roleId: member.roleId,
        username: member.username ?? user?.username ?? 'Unknown',
        email: user?.email ?? 'Unknown',
        roleName: role?.name ?? 'Unknown',
        avatarUrl: avatar?.fileUrl,
        phone: member.phone,
        location: member.location,
        jobTitle: member.jobTitle ?? user?.job_title,
        departmentId: member.departmentId,
        department: dept?.name,
        employmentTypeId: member.employmentTypeId,
        status: member.status,
        skills: member.skills,
        personalNote: member.personalNote,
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
