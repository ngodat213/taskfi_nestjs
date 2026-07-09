import { IException } from '@/domain/exceptions/exceptions.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { Project } from '@/domain/model/project';

import { PaginationDto } from '@/common/dto/pagination.dto';

export class GetProjectsUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly groupRepository: IGroupRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    groupId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<PaginationDto<Project>> {
    const group = await this.groupRepository.findById(groupId);
    if (!group) {
      this.exceptionsService.notFoundException({
        message: 'group.error.NOT_FOUND',
      });
      throw new Error(); // Add throw to prevent further execution (exceptionsService should ideally throw)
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

    const { data, total } = await this.projectRepository.findWithPagination(
      groupId,
      page,
      limit,
      search,
    );

    const totalPages = Math.ceil(total / limit);
    return new PaginationDto<Project>({
      data,
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  }
}
