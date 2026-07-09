import { Notification } from '@/domain/model/notification';
import { PageOptionsDto } from '@/common/dto/page-options.dto';

export interface INotificationRepository {
  insert(notification: Notification): Promise<Notification>;
  findById(id: string): Promise<Notification | null>;
  findPaginatedByUserId(
    userId: string,
    query: PageOptionsDto,
  ): Promise<{ data: Notification[]; total: number }>;
  markAsRead(id: string): Promise<Notification | null>;
  markAllAsRead(userId: string): Promise<void>;
}
