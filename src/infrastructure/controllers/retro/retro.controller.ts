import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { RetroComment } from '@/domain/model/retro-comment';
import { RetroItem } from '@/domain/model/retro-item';
import { RetroSession } from '@/domain/model/retro-session';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { AddRetroCommentDto } from '@/infrastructure/controllers/retro/dto/request/add-retro-comment.dto';
import { CreateRetroItemDto } from '@/infrastructure/controllers/retro/dto/request/create-retro-item.dto';
import { CreateRetroSessionDto } from '@/infrastructure/controllers/retro/dto/request/create-retro-session.dto';
import { UpdateRetroItemDto } from '@/infrastructure/controllers/retro/dto/request/update-retro-item.dto';
import { UpdateRetroSessionDto } from '@/infrastructure/controllers/retro/dto/request/update-retro-session.dto';
import { RetroItemResponseDto } from '@/infrastructure/controllers/retro/dto/response/retro-item-response.dto';
import { RetroSessionDetailResponseDto } from '@/infrastructure/controllers/retro/dto/response/retro-session-detail-response.dto';
import { RetroSessionResponseDto } from '@/infrastructure/controllers/retro/dto/response/retro-session-response.dto';
import { ToggleVoteResponseDto } from '@/infrastructure/controllers/retro/dto/response/toggle-vote-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { AddRetroCommentUseCase } from '@/usecases/retro/add-retro-comment/add-retro-comment.usecase';
import { CreateRetroItemUseCase } from '@/usecases/retro/create-retro-item/create-retro-item.usecase';
import { CreateRetroSessionUseCase } from '@/usecases/retro/create-retro-session/create-retro-session.usecase';
import { DeleteRetroItemUseCase } from '@/usecases/retro/delete-retro-item/delete-retro-item.usecase';
import { GetRetroCommentsUseCase } from '@/usecases/retro/get-retro-comments/get-retro-comments.usecase';
import { GetRetroSessionDetailUseCase } from '@/usecases/retro/get-retro-session-detail/get-retro-session-detail.usecase';
import { GetRetroSessionsUseCase } from '@/usecases/retro/get-retro-sessions/get-retro-sessions.usecase';
import { ToggleRetroVoteUseCase } from '@/usecases/retro/toggle-retro-vote/toggle-retro-vote.usecase';
import { UpdateRetroItemUseCase } from '@/usecases/retro/update-retro-item/update-retro-item.usecase';
import { UpdateRetroSessionUseCase } from '@/usecases/retro/update-retro-session/update-retro-session.usecase';

@ApiTags('Retrospectives')
@Controller()
@UseGuards(JwtAuthGuard)
export class RetroController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_RETRO_SESSION_PROXY)
    private readonly createRetroSessionUseCase: CreateRetroSessionUseCase,
    @Inject(UsecasesProxyModule.GET_RETRO_SESSIONS_PROXY)
    private readonly getRetroSessionsUseCase: GetRetroSessionsUseCase,
    @Inject(UsecasesProxyModule.GET_RETRO_SESSION_DETAIL_PROXY)
    private readonly getRetroSessionDetailUseCase: GetRetroSessionDetailUseCase,
    @Inject(UsecasesProxyModule.UPDATE_RETRO_SESSION_PROXY)
    private readonly updateRetroSessionUseCase: UpdateRetroSessionUseCase,

    @Inject(UsecasesProxyModule.CREATE_RETRO_ITEM_PROXY)
    private readonly createRetroItemUseCase: CreateRetroItemUseCase,
    @Inject(UsecasesProxyModule.UPDATE_RETRO_ITEM_PROXY)
    private readonly updateRetroItemUseCase: UpdateRetroItemUseCase,
    @Inject(UsecasesProxyModule.DELETE_RETRO_ITEM_PROXY)
    private readonly deleteRetroItemUseCase: DeleteRetroItemUseCase,

    @Inject(UsecasesProxyModule.TOGGLE_RETRO_VOTE_PROXY)
    private readonly toggleRetroVoteUseCase: ToggleRetroVoteUseCase,
    @Inject(UsecasesProxyModule.GET_RETRO_COMMENTS_PROXY)
    private readonly getRetroCommentsUseCase: GetRetroCommentsUseCase,
    @Inject(UsecasesProxyModule.ADD_RETRO_COMMENT_PROXY)
    private readonly addRetroCommentUseCase: AddRetroCommentUseCase,
  ) {}

  private mapSessionToDto(session: RetroSession): RetroSessionResponseDto {
    return {
      id: session.id ?? '',
      projectId: session.projectId,
      sprintId: session.sprintId,
      sprintName: session.sprintName,
      title: session.title || session.sprintName,
      date: session.date ?? new Date(),
      sentimentScore: session.sentimentScore ?? 5.0,
      totalPointsCompleted: session.totalPointsCompleted ?? 0,
      totalPointsPlanned: session.totalPointsPlanned ?? 0,
      status: session.status,
      createdById: session.createdById,
      createdAt: session.createdAt ?? new Date(),
      updatedAt: session.updatedAt ?? new Date(),
    };
  }

  private mapItemToDto(item: RetroItem): RetroItemResponseDto {
    return {
      id: item.id ?? '',
      sessionId: item.sessionId,
      category: item.category,
      title: item.title,
      description: item.description,
      tags: item.tags ?? [],
      votesCount: item.votesCount ?? 0,
      completed: item.completed,
      assigneeId: item.assigneeId,
      dueDate: item.dueDate,
      createdById: item.createdById,
      userVoted: item.userVoted,
      createdAt: item.createdAt ?? new Date(),
      updatedAt: item.updatedAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [GET] /projects/:projectId/retros
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get all Retro sessions in a project',
    responseType: [RetroSessionResponseDto],
    responseDesc: 'Retro sessions retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:projectId/retros')
  async getRetroSessions(
    @Param('projectId') projectId: string,
    @Query('sprintId') sprintId?: string,
  ): Promise<RetroSessionResponseDto[]> {
    const sessions = await this.getRetroSessionsUseCase.execute(
      projectId,
      sprintId,
    );
    return sessions.map((s) => this.mapSessionToDto(s));
  }

  // ===========================================================================
  // [POST] /projects/:projectId/retros
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Create a new Retro session for a project/sprint',
    responseType: RetroSessionResponseDto,
    responseDesc: 'Retro session created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('projects/:projectId/retros')
  async createRetroSession(
    @Param('projectId') projectId: string,
    @Body() dto: CreateRetroSessionDto,
    @Request() req: RequestWithUser,
  ): Promise<RetroSessionResponseDto> {
    const session = await this.createRetroSessionUseCase.execute(
      projectId,
      dto,
      req.user.id,
    );
    return this.mapSessionToDto(session);
  }

  // ===========================================================================
  // [GET] /retros/:sessionId
  // ===========================================================================
  @AuthEndpoint({
    summary:
      'Get Retro session details with 3-column items (wentWell, toImprove, actionItem)',
    responseType: RetroSessionDetailResponseDto,
    responseDesc: 'Retro session detail retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('retros/:sessionId')
  async getRetroSessionDetail(
    @Param('sessionId') sessionId: string,
    @Request() req: RequestWithUser,
  ): Promise<RetroSessionDetailResponseDto> {
    const result = await this.getRetroSessionDetailUseCase.execute(
      sessionId,
      req.user.id,
    );
    return {
      session: this.mapSessionToDto(result.session),
      items: {
        wentWell: result.items.wentWell.map((i) => this.mapItemToDto(i)),
        toImprove: result.items.toImprove.map((i) => this.mapItemToDto(i)),
        actionItem: result.items.actionItem.map((i) => this.mapItemToDto(i)),
      },
    };
  }

  // ===========================================================================
  // [PATCH] /retros/:sessionId
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Update Retro session status or sentiment score',
    responseType: RetroSessionResponseDto,
    responseDesc: 'Retro session updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Patch('retros/:sessionId')
  async updateRetroSession(
    @Param('sessionId') sessionId: string,
    @Body() dto: UpdateRetroSessionDto,
  ): Promise<RetroSessionResponseDto> {
    const updated = await this.updateRetroSessionUseCase.execute(
      sessionId,
      dto,
    );
    return this.mapSessionToDto(updated);
  }

  // ===========================================================================
  // [POST] /retros/:sessionId/items
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Create a new Retro item card',
    responseType: RetroItemResponseDto,
    responseDesc: 'Retro item created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('retros/:sessionId/items')
  async createRetroItem(
    @Param('sessionId') sessionId: string,
    @Body() dto: CreateRetroItemDto,
    @Request() req: RequestWithUser,
  ): Promise<RetroItemResponseDto> {
    const item = await this.createRetroItemUseCase.execute(
      sessionId,
      dto,
      req.user.id,
    );
    return this.mapItemToDto(item);
  }

  // ===========================================================================
  // [PATCH] /retros/items/:itemId
  // ===========================================================================
  @AuthEndpoint({
    summary:
      'Update a Retro item (tags, title, completed status, assignee, etc)',
    responseType: RetroItemResponseDto,
    responseDesc: 'Retro item updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Patch('retros/items/:itemId')
  async updateRetroItem(
    @Param('itemId') itemId: string,
    @Body() dto: UpdateRetroItemDto,
  ): Promise<RetroItemResponseDto> {
    const updated = await this.updateRetroItemUseCase.execute(itemId, dto);
    return this.mapItemToDto(updated);
  }

  // ===========================================================================
  // [DELETE] /retros/items/:itemId
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Delete a Retro item',
    responseDesc: 'Retro item deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('retros/items/:itemId')
  async deleteRetroItem(@Param('itemId') itemId: string): Promise<void> {
    await this.deleteRetroItemUseCase.execute(itemId);
  }

  // ===========================================================================
  // [POST] /retros/items/:itemId/vote
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Toggle upvote on a Retro item',
    responseType: ToggleVoteResponseDto,
    responseDesc: 'Vote toggled successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('retros/items/:itemId/vote')
  async toggleVote(
    @Param('itemId') itemId: string,
    @Request() req: RequestWithUser,
  ): Promise<ToggleVoteResponseDto> {
    return await this.toggleRetroVoteUseCase.execute(itemId, req.user.id);
  }

  // ===========================================================================
  // [GET] /retros/items/:itemId/comments
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get comments of a Retro item',
    responseDesc: 'Comments retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('retros/items/:itemId/comments')
  async getRetroComments(
    @Param('itemId') itemId: string,
  ): Promise<RetroComment[]> {
    return await this.getRetroCommentsUseCase.execute(itemId);
  }

  // ===========================================================================
  // [POST] /retros/items/:itemId/comments
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Add a comment to a Retro item',
    responseDesc: 'Comment added successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('retros/items/:itemId/comments')
  async addRetroComment(
    @Param('itemId') itemId: string,
    @Body() dto: AddRetroCommentDto,
    @Request() req: RequestWithUser,
  ): Promise<RetroComment> {
    return await this.addRetroCommentUseCase.execute(
      itemId,
      dto.content,
      req.user.id,
    );
  }
}
