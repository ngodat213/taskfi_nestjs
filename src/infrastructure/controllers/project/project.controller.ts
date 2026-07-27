import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { PaginationDto } from '@/common/dto/pagination.dto';
import { Project } from '@/domain/model/project';
import { Sprint } from '@/domain/model/sprint';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { PermissionsGuard } from '@/infrastructure/common/guards/permissions.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { parseMediaAsset } from '@/infrastructure/common/utils/media-asset.util';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { CreateProjectDto } from '@/infrastructure/controllers/project/dto/request/create-project.dto';
import { GetProjectsQueryDto } from '@/infrastructure/controllers/project/dto/request/get-projects-query.dto';
import { UpdateProjectDto } from '@/infrastructure/controllers/project/dto/request/update-project.dto';
import { ProjectResponseDto } from '@/infrastructure/controllers/project/dto/response/project-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { CreateProjectUseCase } from '@/usecases/project/create-project/create-project.usecase';
import { DeleteProjectUseCase } from '@/usecases/project/delete-project/delete-project.usecase';
import { GetProjectUseCase } from '@/usecases/project/get-project/get-project.usecase';
import { GetProjectsUseCase } from '@/usecases/project/get-projects/get-projects.usecase';
import { UpdateProjectUseCase } from '@/usecases/project/update-project/update-project.usecase';
import { StartSprintUseCase } from '@/usecases/sprint/start-sprint/start-sprint.usecase';

@ApiTags('Project')
@Controller()
@UseGuards(JwtAuthGuard, PermissionsGuard)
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
    @Inject(UsecasesProxyModule.START_SPRINT_PROXY)
    private readonly startSprintUseCase: StartSprintUseCase,
  ) {}

  private mapToDto(project: Project): ProjectResponseDto {
    return {
      id: project.id ?? '',
      workspaceId: project.workspaceId,
      groupId: project.groupId,
      key: project.key,
      name: project.name,
      projectType: project.projectType,
      description: project.description,
      logo: parseMediaAsset(project.logoPublicId, project.leadId),
      leadId: project.leadId,
      createdAt: project.createdAt ?? new Date(),
      updatedAt: project.updatedAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [POST] /groups/:groupId/projects
  // Creates a new project within a specific group.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Create a new project in a workspace',
    responseType: ProjectResponseDto,
    responseDesc: 'Project created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post('groups/:groupId/projects')
  // We cannot easily check project permission since project is not created yet. It requires workspace:update.
  // Wait, groupId implies we need group or workspace scope.
  async createProject(
    @Param('groupId') groupId: string,
    @Body() dto: CreateProjectDto,
    @Request() req: RequestWithUser,
  ): Promise<ProjectResponseDto> {
    const project = await this.createProjectUseCase.execute(
      req.user.id,
      groupId,
      dto.key,
      dto.name,
      dto.projectType,
      dto.description,
      dto.logoPublicId,
      dto.leadId,
    );
    return this.mapToDto(project);
  }

  // ===========================================================================
  // [GET] /groups/:groupId/projects
  // Retrieves a paginated list of all projects within a specific group.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get all projects in a group',
    responseType: ProjectResponseDto,
    responseDesc: 'List of projects retrieved successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
    isPaginated: true,
  })
  @Get('groups/:groupId/projects')
  async getProjects(
    @Param('groupId') groupId: string,
    @Query() query: GetProjectsQueryDto,
    @Request() req: RequestWithUser,
  ): Promise<PaginationDto<ProjectResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const paginatedProjects = await this.getProjectsUseCase.execute(
      req.user.id,
      groupId,
      page,
      limit,
      query.search,
    );

    return new PaginationDto<ProjectResponseDto>({
      ...paginatedProjects,
      data: paginatedProjects.data.map((p) => this.mapToDto(p)),
    });
  }

  // ===========================================================================
  // [GET] /projects/:id
  // Retrieves detailed information about a specific project by its ID.
  // ===========================================================================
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

  // ===========================================================================
  // [PUT] /projects/:id
  // Updates the details (e.g., name, projectType, leadId) of a specific project.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Update a project by ID (PUT)',
    responseType: ProjectResponseDto,
    responseDesc: 'Project updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Put('projects/:id')
  @RequirePermissions({
    scope: ResourceScope.PROJECT,
    paramKey: 'id',
    permissions: ['project:update'],
  })
  async updateProject(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    const project = await this.updateProjectUseCase.execute(
      id,
      dto.name,
      dto.projectType,
      dto.description,
      dto.logoPublicId,
      dto.leadId,
    );
    return this.mapToDto(project);
  }

  @AuthEndpoint({
    summary: 'Update a project by ID (PATCH)',
    responseType: ProjectResponseDto,
    responseDesc: 'Project updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Patch('projects/:id')
  @RequirePermissions({
    scope: ResourceScope.PROJECT,
    paramKey: 'id',
    permissions: ['project:update'],
  })
  async patchProject(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    return this.updateProject(id, dto);
  }

  // ===========================================================================
  // [DELETE] /projects/:id
  // Deletes a specific project by its ID.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Delete a project by ID',
    responseDesc: 'Project deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete('projects/:id')
  @RequirePermissions({
    scope: ResourceScope.PROJECT,
    paramKey: 'id',
    permissions: ['project:delete'],
  })
  async deleteProject(@Param('id') id: string): Promise<void> {
    await this.deleteProjectUseCase.execute(id);
  }

  @Post(':projectId/boards/:boardId/sprints/:sprintId/start')
  @AuthEndpoint({
    summary: 'Start a sprint',
    responseDesc: 'Sprint started successfully',
    isProtected: true,
  })
  async startSprint(
    @Param('boardId') boardId: string,
    @Param('sprintId') sprintId: string,
  ): Promise<Sprint> {
    return this.startSprintUseCase.execute(boardId, sprintId);
  }
}
