import { Injectable } from '@nestjs/common';

import { PageOptionsDto } from '@/common/dto/page-options.dto';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { Notification } from '@/domain/model/notification';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';

@Injectable()
export class GetNotificationsUseCase {
  constructor(
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(
    userId: string,
    query: PageOptionsDto,
  ): Promise<PaginationDto<Notification>> {
    const { data, total } =
      await this.notificationRepository.findPaginatedByUserId(userId, query);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasPreviousPage: page > 1,
      hasNextPage: page < totalPages,
    };
  }
}
