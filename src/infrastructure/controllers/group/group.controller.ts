import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';

import { Group } from '@/domain/model/group';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { PermissionsGuard } from '@/infrastructure/common/guards/permissions.guard';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { ErrorResponseDto } from '@/infrastructure/controllers/common/dto/error-response.dto';
import { ForbiddenErrorResponseDto } from '@/infrastructure/controllers/common/dto/forbidden-error-response.dto';
import { NotFoundErrorResponseDto } from '@/infrastructure/controllers/common/dto/not-found-error-response.dto';
import { GroupResponseDto } from '@/infrastructure/controllers/group/dto/common/group-response.dto';
import { CreateGroupDto } from '@/infrastructure/controllers/group/dto/create-group/create-group.dto';
import { UpdateGroupDto } from '@/infrastructure/controllers/group/dto/update-group/update-group.dto';
import { IGroupController } from '@/infrastructure/controllers/group/group.controller.interface';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { CreateGroupUseCase } from '@/usecases/group/create-group/create-group.usecase';
import { DeleteGroupUseCase } from '@/usecases/group/delete-group/delete-group.usecase';
import { GetGroupUseCase } from '@/usecases/group/get-group/get-group.usecase';
import { GetGroupsUseCase } from '@/usecases/group/get-groups/get-groups.usecase';
import { UpdateGroupUseCase } from '@/usecases/group/update-group/update-group.usecase';

@ApiTags('Groups')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('workspaces/:workspaceId/groups')
export class GroupController implements IGroupController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_GROUP_PROXY)
    private readonly createGroupUseCase: CreateGroupUseCase,
    @Inject(UsecasesProxyModule.UPDATE_GROUP_PROXY)
    private readonly updateGroupUseCase: UpdateGroupUseCase,
    @Inject(UsecasesProxyModule.DELETE_GROUP_PROXY)
    private readonly deleteGroupUseCase: DeleteGroupUseCase,
    @Inject(UsecasesProxyModule.GET_GROUPS_PROXY)
    private readonly getGroupsUseCase: GetGroupsUseCase,
    @Inject(UsecasesProxyModule.GET_GROUP_PROXY)
    private readonly getGroupUseCase: GetGroupUseCase,
  ) {}

  private mapToDto(group: Group): GroupResponseDto {
    return {
      id: group.id ?? '',
      workspaceId: group.workspaceId,
      name: group.name,
      description: group.description,
      logoPublicId: group.logoPublicId,
      createdAt: group.createdAt ?? new Date(),
      updatedAt: group.updatedAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [POST] /workspaces/:workspaceId/groups
  // Creates a new group within the specified workspace.
  // ===========================================================================
  @Post()
  @AuthEndpoint({
    summary: 'Create a new group in a workspace',
    responseDesc: 'Group created successfully',
    responseType: GroupResponseDto,
    badRequestType: ErrorResponseDto,
    forbiddenType: ForbiddenErrorResponseDto,
    isProtected: true,
  })
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:create'],
  })
  async createGroup(
    @Param('workspaceId') workspaceId: string,
    @Body() body: CreateGroupDto,
  ): Promise<GroupResponseDto> {
    const group = await this.createGroupUseCase.execute(
      workspaceId,
      body.name,
      body.description,
      body.logoPublicId,
    );
    return this.mapToDto(group);
  }

  // ===========================================================================
  // [GET] /workspaces/:workspaceId/groups
  // Retrieves a list of groups belonging to a specific workspace.
  // ===========================================================================
  @Get()
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:read'],
  })
  @AuthEndpoint({
    summary: 'Get all groups in a workspace',
    responseDesc: 'List of groups retrieved successfully',
    responseType: [GroupResponseDto],
    badRequestType: ErrorResponseDto,
    forbiddenType: ForbiddenErrorResponseDto,
    isProtected: true,
  })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getGroups(
    @Request() req: RequestWithUser,
    @Param('workspaceId') workspaceId: string,
    @Query('search') search?: string,
  ): Promise<GroupResponseDto[]> {
    const groups = await this.getGroupsUseCase.execute(
      workspaceId,
      req.user.id,
      search,
    );
    return groups.map((g) => this.mapToDto(g));
  }

  // ===========================================================================
  // [GET] /workspaces/:workspaceId/groups/:groupId
  // Retrieves detailed information about a specific group.
  // ===========================================================================
  @Get(':groupId')
  @AuthEndpoint({
    summary: 'Get group details',
    responseDesc: 'Group details retrieved successfully',
    responseType: GroupResponseDto,
    badRequestType: ErrorResponseDto,
    notFoundType: NotFoundErrorResponseDto,
    forbiddenType: ForbiddenErrorResponseDto,
    isProtected: true,
  })
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:read'],
  })
  async getGroup(@Param('groupId') groupId: string): Promise<GroupResponseDto> {
    const group = await this.getGroupUseCase.execute(groupId);
    return this.mapToDto(group);
  }

  // ===========================================================================
  // [PUT] /workspaces/:workspaceId/groups/:groupId
  // Updates an existing group's properties.
  // ===========================================================================
  @Put(':groupId')
  @AuthEndpoint({
    summary: 'Update a group',
    responseDesc: 'Group updated successfully',
    responseType: GroupResponseDto,
    badRequestType: ErrorResponseDto,
    notFoundType: NotFoundErrorResponseDto,
    forbiddenType: ForbiddenErrorResponseDto,
    isProtected: true,
  })
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:update'],
  })
  async updateGroup(
    @Param('groupId') groupId: string,
    @Body() body: UpdateGroupDto,
  ): Promise<GroupResponseDto> {
    const group = await this.updateGroupUseCase.execute(
      groupId,
      body.name,
      body.description,
      body.logoPublicId,
    );
    return this.mapToDto(group);
  }

  // ===========================================================================
  // [DELETE] /workspaces/:workspaceId/groups/:groupId
  // Permanently deletes a group from the workspace.
  // ===========================================================================
  @Delete(':groupId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthEndpoint({
    summary: 'Delete a group',
    responseDesc: 'Group deleted successfully',
    badRequestType: ErrorResponseDto,
    notFoundType: NotFoundErrorResponseDto,
    forbiddenType: ForbiddenErrorResponseDto,
    isProtected: true,
  })
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:delete'],
  })
  async deleteGroup(@Param('groupId') groupId: string): Promise<void> {
    await this.deleteGroupUseCase.execute(groupId);
  }
}
