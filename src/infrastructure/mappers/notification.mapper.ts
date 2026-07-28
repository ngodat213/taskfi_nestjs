import { Prisma } from '@prisma/client';

import { Notification } from '@/domain/model/notification';

export class NotificationMapper {
  static toDomain(
    raw: Prisma.NotificationGetPayload<Record<string, never>>,
  ): Notification {
    const n = new Notification();
    n.id = raw.id;
    n.userId = raw.userId;
    n.type = raw.type ?? '';
    n.title = raw.title;
    n.message = raw.message;
    n.referenceId = raw.referenceId ?? undefined;
    n.isRead = raw.isRead;
    n.createdAt = raw.createdAt;
    n.updatedAt = raw.updatedAt;
    return n;
  }
}
