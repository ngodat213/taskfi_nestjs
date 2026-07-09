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

import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/auth-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ProjectResponseDto,
  GetProjectsQueryDto,
} from '@/infrastructure/controllers/project/dto/project.dto';
import {
  CreateIssueDto,
  UpdateIssueDto,
  IssueResponseDto,
  GetIssuesQueryDto,
  GetIssueStatsQueryDto,
  IssueStatsResponseDto,
} from '@/infrastructure/controllers/project/dto/issue.dto';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { CreateProjectUseCase } from '@/usecases/project/create-project/create-project.usecase';
import { GetProjectsUseCase } from '@/usecases/project/get-projects/get-projects.usecase';
import { GetProjectUseCase } from '@/usecases/project/get-project/get-project.usecase';
import { UpdateProjectUseCase } from '@/usecases/project/update-project/update-project.usecase';
import { DeleteProjectUseCase } from '@/usecases/project/delete-project/delete-project.usecase';
import { CreateIssueUseCase } from '@/usecases/issue/create-issue/create-issue.usecase';
import { GetIssuesUseCase } from '@/usecases/issue/get-issues/get-issues.usecase';
import { GetIssueStatsUseCase } from '@/usecases/issue/get-issue-stats/get-issue-stats.usecase';
import { GetIssueUseCase } from '@/usecases/issue/get-issue/get-issue.usecase';
import { UpdateIssueUseCase } from '@/usecases/issue/update-issue/update-issue.usecase';
import { DeleteIssueUseCase } from '@/usecases/issue/delete-issue/delete-issue.usecase';
import { Project } from '@/domain/model/project';
import { Issue } from '@/domain/model/issue';

@ApiTags('Project')
@Controller()
@UseGuards(JwtAuthGuard)
export class ProjectController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_PROJECT_PROXY)
    private readonly createProjectUseCase: CreateProjectUseCase,
    @Inject(UsecasesProxyModule.GET_PROJECTS_PROXY)
    private readonly getProjectsUseCase: GetProjectsUseCase,
    @Inject(UsecasesProxyModule.GET_PROJECT_PROXY)
    private readonly getProjectUseCase: GetProjectUseCase,
    @Inject(UsecasesProxyModule.UPDATE_PROJECT_PROXY)
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    @Inject(UsecasesProxyModule.DELETE_PROJECT_PROXY)
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
    @Inject(UsecasesProxyModule.CREATE_ISSUE_PROXY)
    private readonly createIssueUseCase: CreateIssueUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUES_PROXY)
    private readonly getIssuesUseCase: GetIssuesUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUE_STATS_PROXY)
    private readonly getIssueStatsUseCase: GetIssueStatsUseCase,
    @Inject(UsecasesProxyModule.GET_ISSUE_PROXY)
    private readonly getIssueUseCase: GetIssueUseCase,
    @Inject(UsecasesProxyModule.UPDATE_ISSUE_PROXY)
    private readonly updateIssueUseCase: UpdateIssueUseCase,
    @Inject(UsecasesProxyModule.DELETE_ISSUE_PROXY)
    private readonly deleteIssueUseCase: DeleteIssueUseCase,
  ) {}

  private mapToDto(project: Project): ProjectResponseDto {
    return {
      id: project.id ?? '',
      workspaceId: project.workspaceId,
      key: project.key,
      name: project.name,
      projectType: project.projectType,
      leadId: project.leadId,
      createdAt: project.createdAt ?? new Date(),
      updatedAt: project.updatedAt ?? new Date(),
    };
  }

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
      assigneeId: issue.assigneeId,
      priority: issue.priority,
      parentId: issue.parentId,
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

  @AuthEndpoint({
    summary: 'Create a new project in a workspace',
    responseType: ProjectResponseDto,
    responseDesc: 'Project created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('workspaces/:workspaceId/projects')
  async createProject(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateProjectDto,
    @Request() req: RequestWithUser,
  ): Promise<ProjectResponseDto> {
    const project = await this.createProjectUseCase.execute(
      req.user.id,
      workspaceId,
      dto.key,
      dto.name,
      dto.projectType,
    );
    return this.mapToDto(project);
  }

  @AuthEndpoint({
    summary: 'Get all projects in a workspace',
    responseType: ProjectResponseDto,
    responseDesc: 'List of projects retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
    isPaginated: true,
  })
  @Get('workspaces/:workspaceId/projects')
  async getProjects(
    @Param('workspaceId') workspaceId: string,
    @Query() query: GetProjectsQueryDto,
    @Request() req: RequestWithUser,
  ): Promise<PaginationDto<ProjectResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const paginatedProjects = await this.getProjectsUseCase.execute(
      req.user.id,
      workspaceId,
      page,
      limit,
      query.search,
    );

    return new PaginationDto<ProjectResponseDto>({
      ...paginatedProjects,
      data: paginatedProjects.data.map((p) => this.mapToDto(p)),
    });
  }

  @AuthEndpoint({
    summary: 'Get a project by ID',
    responseType: ProjectResponseDto,
    responseDesc: 'Project retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Get('projects/:id')
  async getProject(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<ProjectResponseDto> {
    const project = await this.getProjectUseCase.execute(req.user.id, id);
    return this.mapToDto(project);
  }

  @AuthEndpoint({
    summary: 'Update a project by ID',
    responseType: ProjectResponseDto,
    responseDesc: 'Project updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Put('projects/:id')
  async updateProject(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @Request() req: RequestWithUser,
  ): Promise<ProjectResponseDto> {
    const project = await this.updateProjectUseCase.execute(
      req.user.id,
      id,
      dto.name,
      dto.projectType,
      dto.leadId,
    );
    return this.mapToDto(project);
  }

  @AuthEndpoint({
    summary: 'Delete a project by ID',
    responseDesc: 'Project deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('projects/:id')
  async deleteProject(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.deleteProjectUseCase.execute(req.user.id, id);
  }

  // --- ISSUE ENDPOINTS ---

  @AuthEndpoint({
    summary: 'Create a new issue in a project',
    responseType: IssueResponseDto,
    responseDesc: 'Issue created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('projects/:projectId/issues')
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

  @AuthEndpoint({
    summary: 'Update an issue by ID',
    responseType: IssueResponseDto,
    responseDesc: 'Issue updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Put('projects/:projectId/issues/:issueId')
  async updateIssue(
    @Param('issueId') issueId: string,
    @Body() dto: UpdateIssueDto,
    @Request() _req: RequestWithUser,
  ): Promise<IssueResponseDto> {
    const updated = await this.updateIssueUseCase.execute(issueId, dto);
    return this.mapIssueToDto(updated);
  }

  @AuthEndpoint({
    summary: 'Delete an issue by ID',
    responseDesc: 'Issue deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('projects/:projectId/issues/:issueId')
  async deleteIssue(
    @Param('issueId') issueId: string,
    @Request() _req: RequestWithUser,
  ): Promise<void> {
    await this.deleteIssueUseCase.execute(issueId);
  }
}
