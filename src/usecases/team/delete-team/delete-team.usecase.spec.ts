import { NotFoundException } from '@nestjs/common';

import { Team } from '@/domain/model/team';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { DeleteTeamUseCase } from '@/usecases/team/delete-team/delete-team.usecase';

describe('DeleteTeamUseCase', () => {
  let useCase: DeleteTeamUseCase;
  let teamRepository: jest.Mocked<ITeamRepository>;
  let userRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    teamRepository = {
      findById: jest.fn(),
      deleteById: jest.fn(),
      insert: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
    };

    userRepository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      insert: jest.fn(),
      findByEmail: jest.fn(),
      findByIds: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      removeTeamFromUsers: jest.fn(),
    };

    useCase = new DeleteTeamUseCase(teamRepository, userRepository);
  });

  it('should throw NotFoundException if team not found', async () => {
    teamRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('team-1')).rejects.toThrow(NotFoundException);
  });

  it('should delete team and remove team from users', async () => {
    const team = new Team();
    team.id = 'team-1';

    teamRepository.findById.mockResolvedValue(team);
    teamRepository.deleteById.mockResolvedValue(true);

    const result = await useCase.execute('team-1');

    expect(result).toBe(true);
    expect(teamRepository.deleteById).toHaveBeenCalledWith('team-1');
    expect(userRepository.removeTeamFromUsers).toHaveBeenCalledWith('team-1');
  });

  it('should not remove team from users if deletion fails', async () => {
    const team = new Team();
    team.id = 'team-1';

    teamRepository.findById.mockResolvedValue(team);
    teamRepository.deleteById.mockResolvedValue(false);

    const result = await useCase.execute('team-1');

    expect(result).toBe(false);
    expect(userRepository.removeTeamFromUsers).not.toHaveBeenCalled();
  });
});
