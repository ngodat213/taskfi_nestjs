import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { WorkspaceMemberResponseDto } from '@/infrastructure/controllers/workspace/dto/response/workspace-member-response.dto';
import { InviteWorkspaceMemberDto } from '@/infrastructure/controllers/workspace/dto/request/invite-workspace-member.dto';
import { GetMembersQueryDto } from '@/infrastructure/controllers/workspace/dto/request/get-members-query.dto';
import { GetWorkspaceMembersUseCase } from '@/usecases/workspace/get-workspace-members/get-workspace-members.usecase';
import { InviteWorkspaceMemberUseCase } from '@/usecases/workspace/invite-workspace-member/invite-workspace-member.usecase';

import {
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponseDto,
  GetRolesQueryDto,
} from '@/infrastructure/controllers/workspace/dto/request/role.dto';
import { CreateRoleUseCase } from '@/usecases/role/create-role/create-role.usecase';
import { GetRolesUseCase } from '@/usecases/role/get-roles/get-roles.usecase';
import { UpdateRoleUseCase } from '@/usecases/role/update-role/update-role.usecase';
import { DeleteRoleUseCase } from '@/usecases/role/delete-role/delete-role.usecase';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { CreateWorkspaceUseCase } from '@/usecases/workspace/create-workspace/create-workspace.usecase';
import { DeleteWorkspaceUseCase } from '@/usecases/workspace/delete-workspace/delete-workspace.usecase';
import { Param, Delete, Put } from '@nestjs/common';
import { GetWorkspacesUseCase } from '@/usecases/workspace/get-workspaces/get-workspaces.usecase';
import { UpdateWorkspaceUseCase } from '@/usecases/workspace/update-workspace/update-workspace.usecase';
import { CreateWorkspaceDto } from '@/infrastructure/controllers/workspace/dto/request/create-workspace.dto';
import { UpdateWorkspaceDto } from '@/infrastructure/controllers/workspace/dto/request/update-workspace.dto';
import { WorkspaceResponseDto } from '@/infrastructure/controllers/workspace/dto/response/workspace-response.dto';
import { GetWorkspacesQueryDto } from '@/infrastructure/controllers/workspace/dto/request/get-workspaces-query.dto';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/fcm-error-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { PermissionsGuard } from '@/infrastructure/common/guards/permissions.guard';

@ApiTags('Workspace')
@Controller('workspaces')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class WorkspaceController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_WORKSPACE_PROXY)
    private readonly createWorkspaceUseCase: CreateWorkspaceUseCase,
    @Inject(UsecasesProxyModule.GET_WORKSPACES_PROXY)
    private readonly getWorkspacesUseCase: GetWorkspacesUseCase,
    @Inject(UsecasesProxyModule.DELETE_WORKSPACE_PROXY)
    private readonly deleteWorkspaceUseCase: DeleteWorkspaceUseCase,
  ) {}

  // ===========================================================================
  // [POST] /workspaces
  // Creates a new workspace for the current user.
  // ===========================================================================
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
      id: workspace.id ?? '',
      name: workspace.name,
      ownerId: workspace.ownerId,
      logoUrl: workspace.logoUrl,
      createdAt: workspace.createdAt ?? new Date(),
      updatedAt: workspace.updatedAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [GET] /workspaces
  // Retrieves a paginated list of all workspaces the current user belongs to.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Get all workspaces for current user',
    responseType: WorkspaceResponseDto,
    responseDesc: 'Workspaces retrieved successfully',
    isProtected: true,
    isPaginated: true,
  })
  @Get()
  async getWorkspaces(
    @Request() req: RequestWithUser,
    @Query() query: GetWorkspacesQueryDto,
  ): Promise<PaginationDto<WorkspaceResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const paginatedWorkspaces = await this.getWorkspacesUseCase.execute(
      req.user.id,
      page,
      limit,
      query.search,
    );

    return new PaginationDto<WorkspaceResponseDto>({
      ...paginatedWorkspaces,
      data: paginatedWorkspaces.data.map((w) => ({
        id: w.id ?? '',
        name: w.name,
        ownerId: w.ownerId,
        logoUrl: w.logoUrl,
        createdAt: w.createdAt ?? new Date(),
        updatedAt: w.updatedAt ?? new Date(),
      })),
    });
  }

  // ===========================================================================
  // [DELETE] /workspaces/:id
  // Deletes a specific workspace.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Delete a workspace',
    responseType: String, // Or any default type if Void is not supported
    responseDesc: 'Workspace deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete(':id')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:delete'],
  })
  async deleteWorkspace(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<void> {
    await this.deleteWorkspaceUseCase.execute(id, req.user.id);
  }

  // ===========================================================================
  // [PUT] /workspaces/:id
  // Updates the details (e.g., name, logo) of a specific workspace.
  // ===========================================================================
  @Put(':id')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:update'],
  })
  @AuthEndpoint({
    summary: 'Update a workspace',
    responseType: WorkspaceResponseDto,
    responseDesc: 'Workspace updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async updateWorkspace(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: UpdateWorkspaceDto,
    @Inject(UsecasesProxyModule.UPDATE_WORKSPACE_PROXY)
    updateWorkspaceUseCase: UpdateWorkspaceUseCase,
  ): Promise<WorkspaceResponseDto> {
    const workspace = await updateWorkspaceUseCase.execute(
      req.user.id,
      id,
      dto,
    );
    return {
      id: workspace.id ?? '',
      name: workspace.name,
      ownerId: workspace.ownerId,
      logoUrl: workspace.logoUrl,
      createdAt: workspace.createdAt ?? new Date(),
      updatedAt: workspace.updatedAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [POST] /workspaces/:id/members/invite
  // Invites a new user to join the workspace with a specific role.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Invite a new member to the workspace',
    responseType: WorkspaceMemberResponseDto,
    responseDesc: 'Member invited successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post(':id/members/invite')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:invite'],
  })
  async inviteMember(
    @Param('id') id: string,
    @Body() dto: InviteWorkspaceMemberDto,
    @Request() req: RequestWithUser,
    @Inject(UsecasesProxyModule.INVITE_WORKSPACE_MEMBER_PROXY)
    inviteMemberUseCase: InviteWorkspaceMemberUseCase,
  ): Promise<WorkspaceMemberResponseDto> {
    const member = await inviteMemberUseCase.execute(
      id,
      req.user.id,
      dto.email,
      dto.roleId,
    );

    return {
      id: member.id ?? '',
      workspaceId: member.workspaceId,
      userId: member.userId,
      roleId: member.roleId,
      username: 'Pending',
      email: dto.email,
      roleName: 'Pending',
      createdAt: member.createdAt ?? new Date(),
    };
  }

  // ===========================================================================
  // [POST] /workspaces/:id/roles
  // Creates a new custom role within the workspace.
  // ===========================================================================
  @Post(':id/roles')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:update'],
  })
  @AuthEndpoint({
    summary: 'Create a role in the workspace',
    responseType: RoleResponseDto,
    responseDesc: 'Role created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async createRole(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Body() dto: CreateRoleDto,
    @Inject(UsecasesProxyModule.CREATE_ROLE_PROXY)
    createRoleUseCase: CreateRoleUseCase,
  ): Promise<RoleResponseDto> {
    const role = await createRoleUseCase.execute(
      workspaceId,
      dto.name,
      dto.description ?? '',
      dto.permissions,
      req.user.id,
      dto.scope,
    );
    return {
      id: role.id,
      workspaceId: role.workspaceId,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      scope: role.scope,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  // ===========================================================================
  // [GET] /workspaces/:id/roles
  // Retrieves a paginated list of all roles within the workspace.
  // ===========================================================================
  @Get(':id/roles')
  @AuthEndpoint({
    summary: 'Get all roles in the workspace',
    responseType: RoleResponseDto,
    responseDesc: 'Roles retrieved successfully',
    isProtected: true,
    isPaginated: true,
  })
  async getRoles(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Query() query: GetRolesQueryDto,
    @Inject(UsecasesProxyModule.GET_ROLES_PROXY)
    getRolesUseCase: GetRolesUseCase,
  ): Promise<PaginationDto<RoleResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const paginatedRoles = await getRolesUseCase.execute(
      workspaceId,
      req.user.id,
      page,
      limit,
      query.search,
    );

    return new PaginationDto<RoleResponseDto>({
      ...paginatedRoles,
      data: paginatedRoles.data.map((role) => ({
        id: role.id,
        workspaceId: role.workspaceId,
        name: role.name,
        description: role.description,
        permissions: role.permissions,
        scope: role.scope,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
      })),
    });
  }

  // ===========================================================================
  // [PUT] /workspaces/:id/roles/:roleId
  // Updates an existing custom role's permissions or details.
  // ===========================================================================
  @Put(':id/roles/:roleId')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:update'],
  })
  @AuthEndpoint({
    summary: 'Update a role in the workspace',
    responseType: RoleResponseDto,
    responseDesc: 'Role updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async updateRole(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Param('roleId') roleId: string,
    @Body() dto: UpdateRoleDto,
    @Inject(UsecasesProxyModule.UPDATE_ROLE_PROXY)
    updateRoleUseCase: UpdateRoleUseCase,
  ): Promise<RoleResponseDto> {
    const role = await updateRoleUseCase.execute(
      roleId,
      workspaceId,
      req.user.id,
      dto,
    );
    return {
      id: role.id,
      workspaceId: role.workspaceId,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      scope: role.scope,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  // ===========================================================================
  // [DELETE] /workspaces/:id/roles/:roleId
  // Deletes a custom role from the workspace.
  // ===========================================================================
  @Delete(':id/roles/:roleId')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['workspace:update'],
  })
  @AuthEndpoint({
    summary: 'Delete a role from the workspace',
    responseType: String,
    responseDesc: 'Role deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async deleteRole(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Param('roleId') roleId: string,
    @Inject(UsecasesProxyModule.DELETE_ROLE_PROXY)
    deleteRoleUseCase: DeleteRoleUseCase,
  ): Promise<void> {
    await deleteRoleUseCase.execute(roleId, workspaceId);
  }

  // ===========================================================================
  // [GET] /workspaces/:id/members
  // Retrieves a paginated list of all members in the workspace.
  // ===========================================================================
  @Get(':id/members')
  @AuthEndpoint({
    summary: 'Get all members in the workspace',
    responseType: WorkspaceMemberResponseDto,
    responseDesc: 'Members retrieved successfully',
    isProtected: true,
    isPaginated: true,
  })
  async getMembers(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Query() query: GetMembersQueryDto,
    @Inject(UsecasesProxyModule.GET_WORKSPACE_MEMBERS_PROXY)
    getWorkspaceMembersUseCase: GetWorkspaceMembersUseCase,
  ): Promise<PaginationDto<WorkspaceMemberResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    return await getWorkspaceMembersUseCase.execute(
      workspaceId,
      req.user.id,
      page,
      limit,
      query.search,
    );
  }
}
