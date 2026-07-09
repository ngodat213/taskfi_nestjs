import { IException } from '@/domain/exceptions/exceptions.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { Project } from '@/domain/model/project';

import { PaginationDto } from '@/common/dto/pagination.dto';

export class GetProjectsUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly memberRepository: IWorkspaceMemberRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    workspaceId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<PaginationDto<Project>> {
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

    const { data, total } = await this.projectRepository.findWithPagination(
      workspaceId,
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
