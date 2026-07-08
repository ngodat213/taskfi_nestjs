import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { CreateWorkspaceUseCase } from '@/usecases/workspace/create-workspace/create-workspace.usecase';
import { DeleteWorkspaceUseCase } from '@/usecases/workspace/delete-workspace/delete-workspace.usecase';
import { Param, Delete } from '@nestjs/common';
import { GetWorkspacesUseCase } from '@/usecases/workspace/get-workspaces/get-workspaces.usecase';
import {
  CreateWorkspaceDto,
  WorkspaceResponseDto,
} from '@/infrastructure/controllers/workspace/dto/workspace.dto';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/auth-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';

@ApiTags('Workspace')
@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspaceController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_WORKSPACE_PROXY)
    private readonly createWorkspaceUseCase: CreateWorkspaceUseCase,
    @Inject(UsecasesProxyModule.GET_WORKSPACES_PROXY)
    private readonly getWorkspacesUseCase: GetWorkspacesUseCase,
    @Inject(UsecasesProxyModule.DELETE_WORKSPACE_PROXY)
    private readonly deleteWorkspaceUseCase: DeleteWorkspaceUseCase,
  ) {}

  @AuthEndpoint({
    summary: 'Create a new workspace',
    responseType: WorkspaceResponseDto,
    responseDesc: 'Workspace created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post()
  async createWorkspace(
    @Body() dto: CreateWorkspaceDto,
    @Request() req: RequestWithUser,
  ): Promise<WorkspaceResponseDto> {
    const workspace = await this.createWorkspaceUseCase.execute(
      dto.name,
      req.user.id,
      dto.logoUrl,
    );
    return {
      id: workspace.id,
      name: workspace.name,
      ownerId: workspace.ownerId,
      logoUrl: workspace.logoUrl,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    };
  }

  @AuthEndpoint({
    summary: 'Get all workspaces',
    responseType: WorkspaceResponseDto,
    responseDesc: 'Workspaces retrieved successfully',
    isProtected: true,
  })
  @Get()
  async getWorkspaces(): Promise<WorkspaceResponseDto[]> {
    const workspaces = await this.getWorkspacesUseCase.execute();
    return workspaces.map((w) => ({
      id: w.id,
      name: w.name,
      ownerId: w.ownerId,
      logoUrl: w.logoUrl,
      createdAt: w.createdAt,
      updatedAt: w.updatedAt,
    }));
  }

  @AuthEndpoint({
    summary: 'Delete a workspace',
    responseType: String, // Or any default type if Void is not supported
    responseDesc: 'Workspace deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete(':id')
  async deleteWorkspace(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.deleteWorkspaceUseCase.execute(id, req.user.id);
  }
}
