import { Sprint } from '@/domain/model/sprint';
import { ISprintRepository } from '@/domain/repositories/sprintRepository.interface';

export class StartSprintUseCase {
  constructor(private readonly sprintRepository: ISprintRepository) {}

  async execute(boardId: string, sprintId: string): Promise<Sprint> {
    const activeSprint =
      await this.sprintRepository.findActiveSprintByBoardId(boardId);

    if (activeSprint) {
      throw new Error('A sprint is already active on this board');
    }

    const sprint = await this.sprintRepository.startSprint(
      sprintId,
      new Date(),
    );

    if (!sprint) {
      throw new Error('Sprint not found or already started/closed');
    }

    return sprint;
  }
}
