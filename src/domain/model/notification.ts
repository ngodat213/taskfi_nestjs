export class Notification {
  id?: string;
  userId!: string;
  type!: string; // e.g. 'ISSUE_CREATED', 'ISSUE_ASSIGNED', 'ISSUE_STATUS_UPDATED'
  title!: string;
  message!: string;
  referenceId?: string; // e.g. Issue ID
  isRead!: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
