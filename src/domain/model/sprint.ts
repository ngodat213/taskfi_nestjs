export type SprintState = 'future' | 'active' | 'closed' | (string & {});

export class Sprint {
  id?: string;
  boardId!: string;
  name!: string;
  goal?: string;
  startDate?: Date;
  endDate?: Date;
  state?: SprintState;
  createdAt?: Date;
  updatedAt?: Date;
}
