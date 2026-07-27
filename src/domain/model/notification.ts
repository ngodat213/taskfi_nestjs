export type NotificationType =
  | 'ISSUE_CREATED'
  | 'ISSUE_ASSIGNED'
  | 'ISSUE_STATUS_UPDATED'
  | 'COMMENT_ADDED'
  | 'RETRO_INVITE'
  | (string & {});

export class Notification {
  id?: string;
  userId!: string;
  type!: NotificationType;
  title!: string;
  message!: string;
  referenceId?: string;
  isRead!: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
