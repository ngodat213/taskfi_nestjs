import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { PageOptionsDto } from '@/common/dto/page-options.dto';
import { Notification, NotificationType } from '@/domain/model/notification';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import {
  NotificationDocument,
  NotificationEntity,
} from '@/infrastructure/schemas/notification.schema';

@Injectable()
export class NotificationRepository implements INotificationRepository {
  constructor(
    @InjectModel(NotificationEntity.name)
    private readonly notificationModel: Model<NotificationDocument>,
  ) {}

  private mapToDomain(doc: NotificationDocument): Notification {
    const notification = new Notification();
    notification.id = doc._id.toString();
    notification.userId = doc.user_id.toString();
    notification.type = doc.type as NotificationType;
    notification.title = doc.title;
    notification.message = doc.message;
    notification.referenceId = doc.reference_id;
    notification.isRead = doc.is_read;
    notification.createdAt = doc.createdAt;
    notification.updatedAt = doc.updatedAt;
    return notification;
  }

  async insert(notification: Notification): Promise<Notification> {
    const created = new this.notificationModel({
      user_id: new Types.ObjectId(notification.userId),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      reference_id: notification.referenceId,
      is_read: notification.isRead ?? false,
    });
    const saved = await created.save();
    return this.mapToDomain(saved);
  }

  async findById(id: string): Promise<Notification | null> {
    const doc = await this.notificationModel.findById(id).exec();
    return doc ? this.mapToDomain(doc) : null;
  }

  async findPaginatedByUserId(
    userId: string,
    query: PageOptionsDto,
  ): Promise<{ data: Notification[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const filter = { user_id: new Types.ObjectId(userId) };

    const [docs, total] = await Promise.all([
      this.notificationModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.notificationModel.countDocuments(filter).exec(),
    ]);

    return {
      data: docs.map((doc) => this.mapToDomain(doc)),
      total,
    };
  }

  async markAsRead(id: string): Promise<Notification | null> {
    const doc = await this.notificationModel
      .findByIdAndUpdate(
        id,
        { $set: { is_read: true } },
        { returnDocument: 'after' },
      )
      .exec();
    return doc ? this.mapToDomain(doc) : null;
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationModel
      .updateMany(
        { user_id: new Types.ObjectId(userId), is_read: false },
        { $set: { is_read: true } },
      )
      .exec();
  }
}
