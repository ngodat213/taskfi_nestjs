import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { PageOptionsDto } from '@/common/dto/page-options.dto';
import { Notification } from '@/domain/model/notification';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { NotificationMapper } from '@/infrastructure/mappers/notification.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class NotificationSqlRepository implements INotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(notification: Notification): Promise<Notification> {
    const created = await this.prisma.notification.create({
      data: {
        userId: notification.userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        referenceId: notification.referenceId,
        isRead: notification.isRead ?? false,
      },
    });
    return NotificationMapper.toDomain(created);
  }

  async findById(id: string): Promise<Notification | null> {
    const item = await this.prisma.notification.findUnique({ where: { id } });
    return item ? NotificationMapper.toDomain(item) : null;
  }

  async findPaginatedByUserId(
    userId: string,
    query: PageOptionsDto,
  ): Promise<{ data: Notification[]; total: number }> {
    const skip = ((query.page ?? 1) - 1) * (query.limit ?? 10);
    const take = query.limit ?? 10;
    const where: Prisma.NotificationWhereInput = { userId };

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);

    return {
      data: data.map((n) => NotificationMapper.toDomain(n)),
      total,
    };
  }

  async markAsRead(id: string): Promise<Notification | null> {
    const updated = await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
    return NotificationMapper.toDomain(updated);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId },
      data: { isRead: true },
    });
  }
}
