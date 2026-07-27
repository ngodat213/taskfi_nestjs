import { Injectable, NotFoundException } from '@nestjs/common';

import { Notification } from '@/domain/model/notification';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';

@Injectable()
export class MarkNotificationReadUseCase {
  constructor(
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(id: string, userId: string): Promise<Notification> {
    const existing = await this.notificationRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('notification.error.NOT_FOUND');
    }
    if (existing.userId !== userId) {
      throw new NotFoundException('notification.error.NOT_FOUND');
    }

    const updated = await this.notificationRepository.markAsRead(id);
    return updated!;
  }

  async markAll(userId: string): Promise<void> {
    await this.notificationRepository.markAllAsRead(userId);
  }
}
