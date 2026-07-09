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
import { Project } from '@/domain/model/project';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { CreateProjectUseCase } from '@/usecases/project/create-project/create-project.usecase';
import { GetProjectsUseCase } from '@/usecases/project/get-projects/get-projects.usecase';
import { GetProjectUseCase } from '@/usecases/project/get-project/get-project.usecase';
import { UpdateProjectUseCase } from '@/usecases/project/update-project/update-project.usecase';
import { DeleteProjectUseCase } from '@/usecases/project/delete-project/delete-project.usecase';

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

  // ===========================================================================
  // [POST] /workspaces/:workspaceId/projects
  // Creates a new project within a specific workspace.
  // ===========================================================================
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

  // ===========================================================================
  // [GET] /workspaces/:workspaceId/projects
  // Retrieves a paginated list of all projects within a specific workspace.
  // ===========================================================================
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
  async deleteProject(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.deleteProjectUseCase.execute(req.user.id, id);
  }
}
