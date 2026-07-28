import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { PermissionsGuard } from '@/infrastructure/common/guards/permissions.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { UpdateWorkspaceConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/update-workspace-config.dto';
import { WorkspaceConfigResponseDto } from '@/infrastructure/controllers/workspace-config/dto/response/workspace-config-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { GetWorkspaceConfigUseCase } from '@/usecases/workspace-config/get-workspace-config/get-workspace-config.usecase';
import { UpdateWorkspaceConfigUseCase } from '@/usecases/workspace-config/update-workspace-config/update-workspace-config.usecase';

@ApiTags('Workspace Config')
@Controller('workspaces')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class WorkspaceConfigController {
  constructor(
    @Inject(UsecasesProxyModule.GET_WORKSPACE_CONFIG_PROXY)
    private readonly getWorkspaceConfigUseCase: GetWorkspaceConfigUseCase,
    @Inject(UsecasesProxyModule.UPDATE_WORKSPACE_CONFIG_PROXY)
    private readonly updateWorkspaceConfigUseCase: UpdateWorkspaceConfigUseCase,
  ) {}

  @Get(':id/config')
  @AuthEndpoint({
    summary: 'Get workspace configuration',
    responseType: WorkspaceConfigResponseDto,
    responseDesc: 'Returns the workspace configuration',
    isProtected: true,
  })
  async getConfig(
    @Param('id') workspaceId: string,
    @Request() req: RequestWithUser,
  ): Promise<WorkspaceConfigResponseDto> {
    const config = await this.getWorkspaceConfigUseCase.execute(
      req.user.id,
      workspaceId,
    );

    return {
      workspaceId: config.workspaceId,
      statuses: config.statuses ?? [],
      issueTypes: config.issueTypes ?? [],
      priorities: config.priorities ?? [],
      linkTypes: config.linkTypes ?? [],
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  }

  @Put(':id/config')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:update'],
  })
  @AuthEndpoint({
    summary: 'Update workspace configuration',
    responseType: WorkspaceConfigResponseDto,
    responseDesc: 'Workspace configuration updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async updateConfig(
    @Param('id') workspaceId: string,
    @Body() dto: UpdateWorkspaceConfigDto,
    @Request() req: RequestWithUser,
  ): Promise<WorkspaceConfigResponseDto> {
    const config = await this.updateWorkspaceConfigUseCase.execute(
      req.user.id,
      workspaceId,
      dto,
    );

    return {
      workspaceId: config.workspaceId,
      statuses: config.statuses ?? [],
      issueTypes: config.issueTypes ?? [],
      priorities: config.priorities ?? [],
      linkTypes: config.linkTypes ?? [],
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  }
}
