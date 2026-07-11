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
  Req,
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
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/fcm-error-response.dto';
import { CreateGroupDto } from '@/infrastructure/controllers/group/dto/request/create-group.dto';
import { UpdateGroupDto } from '@/infrastructure/controllers/group/dto/request/update-group.dto';
import { GroupResponseDto } from '@/infrastructure/controllers/group/dto/response/group-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { CreateGroupUseCase } from '@/usecases/group/create-group/create-group.usecase';
import { DeleteGroupUseCase } from '@/usecases/group/delete-group/delete-group.usecase';
import { GetGroupUseCase } from '@/usecases/group/get-group/get-group.usecase';
import { GetGroupsUseCase } from '@/usecases/group/get-groups/get-groups.usecase';
import { UpdateGroupUseCase } from '@/usecases/group/update-group/update-group.usecase';

@ApiTags('Groups')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workspaces/:workspaceId/groups')
export class GroupController {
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
      logoUrl: group.logoUrl,
      createdAt: group.createdAt ?? new Date(),
      updatedAt: group.updatedAt ?? new Date(),
    };
  }

  @Post()
  @AuthEndpoint({
    summary: 'Create a new group in a workspace',
    responseType: GroupResponseDto,
    responseDesc: 'Group created',
    badRequestType: FcmErrorResponseDto,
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
    @Req() _req: RequestWithUser,
  ): Promise<GroupResponseDto> {
    const group = await this.createGroupUseCase.execute(
      workspaceId,
      body.name,
      body.description,
      body.logoUrl,
    );
    return this.mapToDto(group);
  }

  @Get()
  @AuthEndpoint({
    summary: 'Get all groups in a workspace',
    responseType: [GroupResponseDto],
    responseDesc: 'List of groups',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:read'],
  })
  @ApiQuery({ name: 'search', required: false, type: String })
  async getGroups(
    @Param('workspaceId') workspaceId: string,
    @Query('search') search?: string,
    @Req() _req?: RequestWithUser,
  ): Promise<GroupResponseDto[]> {
    const groups = await this.getGroupsUseCase.execute(workspaceId, search);
    return groups.map((g) => this.mapToDto(g));
  }

  @Get(':groupId')
  @AuthEndpoint({
    summary: 'Get group details',
    responseType: GroupResponseDto,
    responseDesc: 'Group details',
    badRequestType: FcmErrorResponseDto,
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

  @Put(':groupId')
  @AuthEndpoint({
    summary: 'Update a group',
    responseType: GroupResponseDto,
    responseDesc: 'Group updated',
    badRequestType: FcmErrorResponseDto,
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
      body.logoUrl,
    );
    return this.mapToDto(group);
  }

  @Delete(':groupId')
  @AuthEndpoint({
    summary: 'Delete a group',
    responseDesc: 'Group deleted',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['group:delete'],
  })
  async deleteGroup(
    @Param('groupId') groupId: string,
  ): Promise<{ success: boolean }> {
    await this.deleteGroupUseCase.execute(groupId);
    return { success: true };
  }
}
