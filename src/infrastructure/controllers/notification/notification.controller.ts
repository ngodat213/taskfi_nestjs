import {
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { PageOptionsDto } from '@/common/dto/page-options.dto';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { Notification } from '@/domain/model/notification';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { GetNotificationsUseCase } from '@/usecases/notification/get-notifications/get-notifications.usecase';
import { MarkNotificationReadUseCase } from '@/usecases/notification/mark-notification-read/mark-notification-read.usecase';

@Controller('notifications')
@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(
    @Inject(UsecasesProxyModule.GET_NOTIFICATIONS_PROXY)
    private readonly getNotificationsUseCase: GetNotificationsUseCase,
    @Inject(UsecasesProxyModule.MARK_NOTIFICATION_READ_PROXY)
    private readonly markNotificationReadUseCase: MarkNotificationReadUseCase,
  ) {}

  @Get()
  @AuthEndpoint({
    summary: 'Get user notifications',
    responseDesc: 'Returns paginated notifications',
  })
  async getNotifications(
    @Request() req: RequestWithUser,
    @Query() query: PageOptionsDto,
  ): Promise<PaginationDto<Notification>> {
    return await this.getNotificationsUseCase.execute(req.user.id, query);
  }

  @Patch(':id/read')
  @AuthEndpoint({
    summary: 'Mark a notification as read',
    responseDesc: 'Returns the updated notification',
  })
  async markAsRead(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<Notification> {
    return await this.markNotificationReadUseCase.execute(id, req.user.id);
  }

  @Patch('read/all')
  @AuthEndpoint({
    summary: 'Mark all notifications as read',
    responseDesc: 'Returns success',
  })
  async markAllAsRead(
    @Request() req: RequestWithUser,
  ): Promise<{ success: boolean }> {
    await this.markNotificationReadUseCase.markAll(req.user.id);
    return { success: true };
  }
}
