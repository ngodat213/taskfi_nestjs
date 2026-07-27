export class RetroItem {
  id?: string;
  sessionId!: string;
  category!: 'WENT_WELL' | 'TO_IMPROVE' | 'ACTION_ITEM';
  title!: string;
  description?: string;
  tags?: string[];
  votesCount?: number;
  completed?: boolean;
  assigneeId?: string;
  dueDate?: Date;
  createdById!: string;
  userVoted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
