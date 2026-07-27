import { NotFoundException } from '@nestjs/common';

import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';

export class DeleteTeamUseCase {
  constructor(
    private readonly teamRepository: ITeamRepository,
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(teamId: string): Promise<boolean> {
    const team = await this.teamRepository.findById(teamId);
    if (!team) {
      throw new NotFoundException('team.error.NOT_FOUND');
    }

    const isDeleted = await this.teamRepository.deleteById(teamId);
    if (isDeleted) {
      // Remove team assignment from all users
      await this.userRepository.removeTeamFromUsers(teamId);
    }
    return isDeleted;
  }
}
