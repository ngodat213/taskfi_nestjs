export class RetroSession {
  id?: string;
  projectId!: string;
  sprintId?: string;
  sprintName!: string;
  title?: string;
  date?: Date;
  sentimentScore?: number;
  totalPointsCompleted?: number;
  totalPointsPlanned?: number;
  status!: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED';
  createdById!: string;
  createdAt?: Date;
  updatedAt?: Date;
}
