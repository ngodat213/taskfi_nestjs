import { Sprint } from '@/domain/model/sprint';

export interface ISprintRepository {
  findActiveSprintByBoardId(boardId: string): Promise<Sprint | null>;
  startSprint(sprintId: string, startDate: Date): Promise<Sprint | null>;
}
