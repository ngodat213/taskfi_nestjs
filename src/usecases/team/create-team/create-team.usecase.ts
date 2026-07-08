import { Team } from '@/domain/model/team';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';

export class CreateTeamUseCase {
  constructor(
    private readonly teamRepository: ITeamRepository,
    private readonly workspaceRepository: IWorkspaceRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(
    workspaceId: string,
    name: string,
    description?: string,
  ): Promise<Team> {
    if (!name || name.trim() === '') {
      this.exceptionsService.badRequestException({
        message: 'team.error.NAME_REQUIRED',
      });
    }

    if (!workspaceId) {
      this.exceptionsService.badRequestException({
        message: 'team.error.WORKSPACE_ID_REQUIRED',
      });
    }

    const workspace = await this.workspaceRepository.findById(workspaceId);
    if (!workspace) {
      this.exceptionsService.notFoundException({
        message: 'workspace.error.NOT_FOUND',
      });
    }

    const team = new Team();
    team.workspaceId = workspaceId;
    team.name = name.trim();
    team.description = description?.trim();

    return await this.teamRepository.insert(team);
  }
}
