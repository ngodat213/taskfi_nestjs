import { IsNotEmpty, IsString } from 'class-validator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';

import { PaginationDto } from '@/common/dto/pagination.dto';
import { AuditLog } from '@/domain/model/audit-log';
import { Comment } from '@/domain/model/comment';
import { Issue } from '@/domain/model/issue';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { PermissionsGuard } from '@/infrastructure/common/guards/permissions.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { CreateIssueLinkDto } from '@/infrastructure/controllers/issue/dto/request/create-issue-link.dto';
import { CreateIssueDto } from '@/infrastructure/controllers/issue/dto/request/create-issue.dto';
import { GetIssueStatsQueryDto } from '@/infrastructure/controllers/issue/dto/request/get-issue-stats-query.dto';
import { GetIssuesQueryDto } from '@/infrastructure/controllers/issue/dto/request/get-issues-query.dto';
import { UpdateIssueDto } from '@/infrastructure/controllers/issue/dto/request/update-issue.dto';
import { IssueResponseDto } from '@/infrastructure/controllers/issue/dto/response/issue-response.dto';
import { IssueStatsResponseDto } from '@/infrastructure/controllers/issue/dto/response/issue-stats-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { AddCommentUseCases } from '@/usecases/issue/add-comment/add-comment.usecase';
import { CreateIssueUseCase } from '@/usecases/issue/create-issue/create-issue.usecase';
import { DeleteIssueUseCase } from '@/usecases/issue/delete-issue/delete-issue.usecase';
import { GetActivitiesUseCases } from '@/usecases/issue/get-activities/get-activities.usecase';
import { GetCommentsUseCases } from '@/usecases/issue/get-comments/get-comments.usecase';
import { GetIssueChildrenUseCase } from '@/usecases/issue/get-issue-children/get-issue-children.usecase';
import { GetIssueStatsUseCase } from '@/usecases/issue/get-issue-stats/get-issue-stats.usecase';
import { GetIssueUseCase } from '@/usecases/issue/get-issue/get-issue.usecase';
import { GetIssuesUseCase } from '@/usecases/issue/get-issues/get-issues.usecase';
import { LinkIssueUseCase } from '@/usecases/issue/link-issue/link-issue.usecase';
import { UnlinkIssueUseCase } from '@/usecases/issue/unlink-issue/unlink-issue.usecase';
import { UpdateIssueUseCase } from '@/usecases/issue/update-issue/update-issue.usecase';

export class AddCommentDto {
  @ApiProperty({ description: 'Comment body' })
  @IsNotEmpty()
  @IsString()
  body!: string;
}

@ApiTags('Issue')
@Controller()
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class IssueController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_ISSUE_PROXY)
    private readonly createIssueUseCase: CreateIssueUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUES_PROXY)
    private readonly getIssuesUseCase: GetIssuesUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUE_STATS_PROXY)
    private readonly getIssueStatsUseCase: GetIssueStatsUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUE_PROXY)
    private readonly getIssueUseCase: GetIssueUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUE_CHILDREN_PROXY)
    private readonly getIssueChildrenUseCase: GetIssueChildrenUseCase,
    @Inject(UsecasesProxyModule.UPDATE_ISSUE_PROXY)
    private readonly updateIssueUseCase: UpdateIssueUseCase,
    @Inject(UsecasesProxyModule.DELETE_ISSUE_PROXY)
    private readonly deleteIssueUseCase: DeleteIssueUseCase,
    @Inject(UsecasesProxyModule.LINK_ISSUE_PROXY)
    private readonly linkIssueUseCase: LinkIssueUseCase,
    @Inject(UsecasesProxyModule.UNLINK_ISSUE_PROXY)
    private readonly unlinkIssueUseCase: UnlinkIssueUseCase,
    @Inject(UsecasesProxyModule.ADD_COMMENT_PROXY)
    private readonly addCommentUseCase: AddCommentUseCases,
    @Inject(UsecasesProxyModule.GET_COMMENTS_PROXY)
    private readonly getCommentsUseCase: GetCommentsUseCases,
    @Inject(UsecasesProxyModule.GET_ACTIVITIES_PROXY)
    private readonly getActivitiesUseCase: GetActivitiesUseCases,
  ) {}

  private mapIssueToDto(issue: Issue): IssueResponseDto {
    return {
      id: issue.id ?? '',
      projectId: issue.projectId,
      issueKey: issue.issueKey,
      type: issue.type,
      status: issue.status,
      summary: issue.summary,
      description: issue.description,
      reporterId: issue.reporterId,
      reporter: issue.reporter,
      assigneeId: issue.assigneeId,
      assignee: issue.assignee,
      priority: issue.priority,
      parentId: issue.parentId ?? null,
      sprintId: issue.sprintId,
      storyPoints: issue.storyPoints,
      originalEstimateSeconds: issue.originalEstimateSeconds,
      remainingEstimateSeconds: issue.remainingEstimateSeconds,
      timeSpentSeconds: issue.timeSpentSeconds,
      dueDate: issue.dueDate,
      links: issue.links,
      attachments: issue.attachments,
      createdAt: issue.createdAt!,
      updatedAt: issue.updatedAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [POST] /projects/:projectId/issues
  // Creates a new issue within a specific project.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Create a new issue in a project',
    responseType: IssueResponseDto,
    responseDesc: 'Issue created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('projects/:projectId/issues')
  @RequirePermissions({
    scope: ResourceScope.PROJECT,
    paramKey: 'projectId',
    permissions: ['task:create'],
  })
  async createIssue(
    @Param('projectId') projectId: string,
    @Body() dto: CreateIssueDto,
    @Request() req: RequestWithUser,
  ): Promise<IssueResponseDto> {
    const issue = await this.createIssueUseCase.execute(
      req.user.id,
      projectId,
      dto,
    );
    return this.mapIssueToDto(issue);
  }

  // ===========================================================================
  // [GET] /projects/:projectId/issues
  // Retrieves a paginated list of all issues within a specific project.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get all issues in a project',
    responseType: IssueResponseDto,
    responseDesc: 'List of issues retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
    isPaginated: true,
  })
  @Get('projects/:projectId/issues')
  async getIssues(
    @Param('projectId') projectId: string,
    @Query() query: GetIssuesQueryDto,
    @Request() _req: RequestWithUser,
  ): Promise<PaginationDto<IssueResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const filters = {
      search: query.search,
      teamId: query.teamId,
      assigneeId: query.assigneeId,
      reporterId: query.reporterId,
      type: query.type,
      status: query.status,
      priority: query.priority,
      hasParent: query.hasParent,
      childType: query.childType,
      parentType: query.parentType,
    };

    const paginatedIssues = await this.getIssuesUseCase.execute(
      projectId,
      page,
      limit,
      filters,
    );

    return new PaginationDto<IssueResponseDto>({
      ...paginatedIssues,
      data: paginatedIssues.data.map((i) => this.mapIssueToDto(i)),
    });
  }

  // ===========================================================================
  // [GET] /projects/:projectId/issues/statistics
  // Retrieves statistics (e.g. counts by status) for issues in a project.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get issue statistics',
    responseType: IssueStatsResponseDto,
    responseDesc: 'Issue statistics retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:projectId/issues/statistics')
  async getIssueStats(
    @Param('projectId') projectId: string,
    @Query() query: GetIssueStatsQueryDto,
  ): Promise<IssueStatsResponseDto> {
    const filters = {
      search: query.search,
      teamId: query.teamId,
      assigneeId: query.assigneeId,
      reporterId: query.reporterId,
      type: query.type,
      status: query.status,
      priority: query.priority,
    };

    return this.getIssueStatsUseCase.execute(projectId, filters);
  }

  // ===========================================================================
  // [GET] /projects/:projectId/issues/parent-options
  // Retrieves a list of issues eligible to be parents for a specific task type.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get parent issue options for a specific task type',
    responseType: [IssueResponseDto],
    responseDesc: 'Eligible parent issues retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:projectId/issues/parent-options')
  async getParentOptions(
    @Param('projectId') projectId: string,
    @Query('type') type: string,
    @Query('search') search?: string,
  ): Promise<IssueResponseDto[]> {
    const paginated = await this.getIssuesUseCase.execute(projectId, 1, 50, {
      childType: type,
      hasParent: false,
      search,
    });
    return paginated.data.map((i) => this.mapIssueToDto(i));
  }

  // ===========================================================================
  // [GET] /projects/:projectId/issues/child-options
  // Retrieves a list of unassigned issues eligible to be attached as children.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get child issue options eligible to be attached to a parent',
    responseType: [IssueResponseDto],
    responseDesc: 'Eligible child issues retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:projectId/issues/child-options')
  async getChildOptions(
    @Param('projectId') projectId: string,
    @Query('parentType') parentType?: string,
    @Query('search') search?: string,
  ): Promise<IssueResponseDto[]> {
    const paginated = await this.getIssuesUseCase.execute(projectId, 1, 50, {
      hasParent: false,
      parentType,
      search,
    });
    return paginated.data.map((i) => this.mapIssueToDto(i));
  }

  // ===========================================================================
  // [GET] /projects/:projectId/issues/:issueId
  // Retrieves detailed information about a specific issue by its ID.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get an issue by ID',
    responseType: IssueResponseDto,
    responseDesc: 'Issue retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:projectId/issues/:issueId')
  async getIssue(
    @Param('issueId') issueId: string,
    @Request() _req: RequestWithUser,
  ): Promise<IssueResponseDto> {
    const issue = await this.getIssueUseCase.execute(issueId);
    return this.mapIssueToDto(issue);
  }

  // ===========================================================================
  // [GET] /projects/:projectId/issues/:issueId/children
  // Retrieves the children (subtasks) of a specific issue.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get children of an issue',
    responseType: [IssueResponseDto],
    responseDesc: 'Children retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:projectId/issues/:issueId/children')
  async getIssueChildren(
    @Param('issueId') issueId: string,
    @Request() _req: RequestWithUser,
  ): Promise<IssueResponseDto[]> {
    const children = await this.getIssueChildrenUseCase.execute(issueId);
    return children.map((child) => this.mapIssueToDto(child));
  }

  // ===========================================================================
  // [PUT] /projects/:projectId/issues/:issueId
  // Updates the details of a specific issue.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Update an issue by ID',
    responseType: IssueResponseDto,
    responseDesc: 'Issue updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Put('projects/:projectId/issues/:issueId')
  @RequirePermissions({
    scope: ResourceScope.PROJECT,
    paramKey: 'projectId',
    permissions: ['task:update'],
  })
  async updateIssue(
    @Param('projectId') projectId: string,
    @Param('issueId') issueId: string,
    @Body() dto: UpdateIssueDto,
    @Request() req: RequestWithUser,
  ): Promise<IssueResponseDto> {
    const updated = await this.updateIssueUseCase.execute(
      issueId,
      dto,
      req.user.id,
      projectId,
    );
    return this.mapIssueToDto(updated);
  }

  // ===========================================================================
  // [DELETE] /projects/:projectId/issues/:issueId
  // Deletes a specific issue by its ID.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Delete an issue by ID',
    responseDesc: 'Issue deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('projects/:projectId/issues/:issueId')
  @RequirePermissions({
    scope: ResourceScope.PROJECT,
    paramKey: 'projectId',
    permissions: ['task:delete'],
  })
  async deleteIssue(
    @Param('issueId') issueId: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.deleteIssueUseCase.execute(issueId, req.user.id);
  }

  // ===========================================================================
  // [POST] /issues/:issueId/links
  // Adds a bidirectional link to another issue.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Link issue to another issue bidirectionally',
    responseType: IssueResponseDto,
    responseDesc: 'Issue linked successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('issues/:issueId/links')
  @RequirePermissions({
    scope: ResourceScope.ISSUE,
    paramKey: 'issueId',
    permissions: ['task:update'],
  })
  async linkIssue(
    @Param('issueId') issueId: string,
    @Body() dto: CreateIssueLinkDto,
    @Request() req: RequestWithUser,
  ): Promise<IssueResponseDto> {
    const updated = await this.linkIssueUseCase.execute(
      issueId,
      dto.targetIssueId,
      dto.type,
      req.user.id,
    );
    return this.mapIssueToDto(updated);
  }

  // ===========================================================================
  // [DELETE] /issues/:issueId/links/:targetIssueId
  // Removes a bidirectional link between two issues.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Remove bidirectional link between issues',
    responseType: IssueResponseDto,
    responseDesc: 'Issue unlinked successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('issues/:issueId/links/:targetIssueId')
  @RequirePermissions({
    scope: ResourceScope.ISSUE,
    paramKey: 'issueId',
    permissions: ['task:update'],
  })
  async unlinkIssue(
    @Param('issueId') issueId: string,
    @Param('targetIssueId') targetIssueId: string,
    @Request() req: RequestWithUser,
  ): Promise<IssueResponseDto> {
    const updated = await this.unlinkIssueUseCase.execute(
      issueId,
      targetIssueId,
      req.user.id,
    );
    return this.mapIssueToDto(updated);
  }

  // --- COMMENTS & ACTIVITIES ---

  // ===========================================================================
  // [POST] /issues/:issueId/comments
  // Adds a comment to a specific issue.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Add a comment to an issue',
    responseDesc: 'Comment added successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('issues/:issueId/comments')
  @RequirePermissions({
    scope: ResourceScope.ISSUE,
    paramKey: 'issueId',
    permissions: ['comment:create'],
  })
  async addComment(
    @Param('issueId') issueId: string,
    @Body() dto: AddCommentDto,
    @Request() req: RequestWithUser,
  ): Promise<Comment> {
    const userId = req.user.id;
    return await this.addCommentUseCase.execute(issueId, userId, dto.body);
  }

  // ===========================================================================
  // [GET] /issues/:issueId/comments
  // Retrieves all comments for a specific issue.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get comments for an issue',
    responseDesc: 'Comments retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('issues/:issueId/comments')
  async getComments(@Param('issueId') issueId: string): Promise<Comment[]> {
    return await this.getCommentsUseCase.execute(issueId);
  }

  // ===========================================================================
  // [GET] /issues/:issueId/activities
  // Retrieves all activities (audit logs) for a specific issue.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get activities for an issue',
    responseDesc: 'Activities retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('issues/:issueId/activities')
  async getActivities(@Param('issueId') issueId: string): Promise<AuditLog[]> {
    return await this.getActivitiesUseCase.execute(issueId);
  }
}
