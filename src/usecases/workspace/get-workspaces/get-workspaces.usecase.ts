import { PaginationDto } from '@/common/dto/pagination.dto';
import { Workspace } from '@/domain/model/workspace';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class GetWorkspacesUseCase {
  constructor(
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly workspaceMemberRepository: IWorkspaceMemberRepository,
  ) {}

  async execute(
    userId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<PaginationDto<Workspace>> {
    const members = await this.workspaceMemberRepository.findByUser(userId);
    if (members.length === 0) {
      return new PaginationDto<Workspace>({
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    }

    const workspaceIds = members.map((m) => m.workspaceId);

    const { data, total } =
      await this.workspaceRepository.findByIdsWithPagination(
        workspaceIds,
        page,
        limit,
        search,
      );

    const totalPages = Math.ceil(total / limit);

    return new PaginationDto<Workspace>({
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
