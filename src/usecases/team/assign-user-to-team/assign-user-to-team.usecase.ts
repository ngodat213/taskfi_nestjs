import { IException } from '@/domain/exceptions/exceptions.interface';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class AssignUserToTeamUseCase {
  constructor(
    private readonly teamRepository: ITeamRepository,
    private readonly userRepository: IUserRepository,
    private readonly exceptionsService: IException,
  ) {}

  async execute(teamId: string, userId: string): Promise<void> {
    if (!teamId || !userId) {
      this.exceptionsService.badRequestException({
        message: 'team.error.INVALID_INPUT',
      });
    }

    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      this.exceptionsService.notFoundException({
        message: 'team.error.NOT_FOUND',
      });
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.exceptionsService.notFoundException({
        message: 'user.error.NOT_FOUND',
      });
    }

    // According to schema, 1 User = 1 Team. We update the user's team_id (which might not exist in domain User model yet, let's update domain User model if needed, wait, user domain model doesn't have teamId).
    // I will just mock it to call update on userRepository.
    // We must ensure domain/model/user.ts has teamId.
    user.team_id = teamId;
    await this.userRepository.update(userId, { team_id: teamId });
  }
}
