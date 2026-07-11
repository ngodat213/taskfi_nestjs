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
import {
  CreateDepartmentDto,
  UpdateDepartmentDto,
} from '@/infrastructure/controllers/workspace/dto/request/department.dto';
import { GetDepartmentsQueryDto } from '@/infrastructure/controllers/workspace/dto/request/get-departments-query.dto';
import { DepartmentResponseDto } from '@/infrastructure/controllers/workspace/dto/response/department-response.dto';
import { CreateDepartmentUseCase } from '@/usecases/department/create-department/create-department.usecase';
import { GetDepartmentsUseCase } from '@/usecases/department/get-departments/get-departments.usecase';
import { UpdateDepartmentUseCase } from '@/usecases/department/update-department/update-department.usecase';
import { DeleteDepartmentUseCase } from '@/usecases/department/delete-department/delete-department.usecase';
import { CreateEmploymentTypeUseCase } from '@/usecases/employment-type/create-employment-type/create-employment-type.usecase';
import { GetEmploymentTypesUseCase } from '@/usecases/employment-type/get-employment-types/get-employment-types.usecase';
import { UpdateEmploymentTypeUseCase } from '@/usecases/employment-type/update-employment-type/update-employment-type.usecase';
import { DeleteEmploymentTypeUseCase } from '@/usecases/employment-type/delete-employment-type/delete-employment-type.usecase';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { PermissionsGuard } from '@/infrastructure/common/guards/permissions.guard';
import { CreateEmploymentTypeDto } from '@/infrastructure/controllers/workspace/dto/request/create-employment-type.dto';
import { EmploymentTypeResponseDto } from '@/infrastructure/controllers/workspace/dto/response/employment-type-response.dto';
import { UpdateEmploymentTypeDto } from '@/infrastructure/controllers/workspace/dto/request/update-employment-type.dto';
import { GetEmploymentTypesQueryDto } from '@/infrastructure/controllers/workspace/dto/request/get-employment-types-query.dto';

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
    @Inject(UsecasesProxyModule.UPDATE_WORKSPACE_PROXY)
    private readonly updateWorkspaceUseCase: UpdateWorkspaceUseCase,
    @Inject(UsecasesProxyModule.INVITE_WORKSPACE_MEMBER_PROXY)
    private readonly inviteMemberUseCase: InviteWorkspaceMemberUseCase,
    @Inject(UsecasesProxyModule.CREATE_ROLE_PROXY)
    private readonly createRoleUseCase: CreateRoleUseCase,
    @Inject(UsecasesProxyModule.GET_ROLES_PROXY)
    private readonly getRolesUseCase: GetRolesUseCase,
    @Inject(UsecasesProxyModule.UPDATE_ROLE_PROXY)
    private readonly updateRoleUseCase: UpdateRoleUseCase,
    @Inject(UsecasesProxyModule.DELETE_ROLE_PROXY)
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
    @Inject(UsecasesProxyModule.GET_WORKSPACE_MEMBERS_PROXY)
    private readonly getWorkspaceMembersUseCase: GetWorkspaceMembersUseCase,
    @Inject(UsecasesProxyModule.CREATE_DEPARTMENT_PROXY)
    private readonly createDepartmentUseCase: CreateDepartmentUseCase,
    @Inject(UsecasesProxyModule.GET_DEPARTMENTS_PROXY)
    private readonly getDepartmentsUseCase: GetDepartmentsUseCase,
    @Inject(UsecasesProxyModule.UPDATE_DEPARTMENT_PROXY)
    private readonly updateDepartmentUseCase: UpdateDepartmentUseCase,
    @Inject(UsecasesProxyModule.DELETE_DEPARTMENT_PROXY)
    private readonly deleteDepartmentUseCase: DeleteDepartmentUseCase,
    @Inject(UsecasesProxyModule.CREATE_EMPLOYMENT_TYPE_PROXY)
    private readonly createEmploymentTypeUseCase: CreateEmploymentTypeUseCase,
    @Inject(UsecasesProxyModule.GET_EMPLOYMENT_TYPES_PROXY)
    private readonly getEmploymentTypesUseCase: GetEmploymentTypesUseCase,
    @Inject(UsecasesProxyModule.UPDATE_EMPLOYMENT_TYPE_PROXY)
    private readonly updateEmploymentTypeUseCase: UpdateEmploymentTypeUseCase,
    @Inject(UsecasesProxyModule.DELETE_EMPLOYMENT_TYPE_PROXY)
    private readonly deleteEmploymentTypeUseCase: DeleteEmploymentTypeUseCase,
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
  async deleteWorkspace(@Param('id') id: string): Promise<void> {
    await this.deleteWorkspaceUseCase.execute(id);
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
    @Param('id') id: string,
    @Body() dto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto> {
    const workspace = await this.updateWorkspaceUseCase.execute(id, dto);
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
  ): Promise<WorkspaceMemberResponseDto> {
    const member = await this.inviteMemberUseCase.execute(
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
    permissions: ['role:create'],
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
  ): Promise<RoleResponseDto> {
    const role = await this.createRoleUseCase.execute(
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
  ): Promise<PaginationDto<RoleResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const paginatedRoles = await this.getRolesUseCase.execute(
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
    permissions: ['role:update'],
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
  ): Promise<RoleResponseDto> {
    const role = await this.updateRoleUseCase.execute(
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
    permissions: ['role:delete'],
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
  ): Promise<void> {
    await this.deleteRoleUseCase.execute(roleId, workspaceId);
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
  ): Promise<PaginationDto<WorkspaceMemberResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    return await this.getWorkspaceMembersUseCase.execute(
      workspaceId,
      req.user.id,
      page,
      limit,
      query.search,
    );
  }
  // ===========================================================================
  // [POST] /workspaces/:id/departments
  // Creates a new department in the workspace.
  // ===========================================================================
  @Post(':id/departments')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['department:create'],
  })
  @AuthEndpoint({
    summary: 'Create a new department in the workspace',
    responseType: DepartmentResponseDto,
    responseDesc: 'Department created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async createDepartment(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Body() dto: CreateDepartmentDto,
  ): Promise<DepartmentResponseDto> {
    const department = await this.createDepartmentUseCase.execute(
      workspaceId,
      dto.name,
      dto.description,
    );
    return new DepartmentResponseDto(department);
  }

  // ===========================================================================
  // [GET] /workspaces/:id/departments
  // Retrieves a list of all departments in the workspace.
  // ===========================================================================
  @Get(':id/departments')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: [], // Assuming all members can view departments, or restrict to specific permissions if needed.
  })
  @AuthEndpoint({
    summary: 'Get all departments in the workspace',
    responseType: DepartmentResponseDto,
    responseDesc: 'Departments retrieved successfully',
    isProtected: true,
  })
  async getDepartments(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Query() query: GetDepartmentsQueryDto,
  ): Promise<DepartmentResponseDto[]> {
    const departments = await this.getDepartmentsUseCase.execute(
      workspaceId,
      query.search,
    );
    return departments.map((d) => new DepartmentResponseDto(d));
  }

  // ===========================================================================
  // [PUT] /workspaces/:id/departments/:departmentId
  // Updates a department in the workspace.
  // ===========================================================================
  @Put(':id/departments/:departmentId')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['department:update'],
  })
  @AuthEndpoint({
    summary: 'Update a department in the workspace',
    responseType: DepartmentResponseDto,
    responseDesc: 'Department updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async updateDepartment(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Param('departmentId') departmentId: string,
    @Body() dto: UpdateDepartmentDto,
  ): Promise<DepartmentResponseDto> {
    const department = await this.updateDepartmentUseCase.execute(
      departmentId,
      dto.name,
      dto.description,
    );
    return new DepartmentResponseDto(department);
  }

  // ===========================================================================
  // [DELETE] /workspaces/:id/departments/:departmentId
  // Deletes a department from the workspace.
  // ===========================================================================
  @Delete(':id/departments/:departmentId')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['department:delete'],
  })
  @AuthEndpoint({
    summary: 'Delete a department from the workspace',
    responseType: String,
    responseDesc: 'Department deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async deleteDepartment(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Param('departmentId') departmentId: string,
  ): Promise<void> {
    await this.deleteDepartmentUseCase.execute(departmentId);
  }

  // ===========================================================================
  // [POST] /workspaces/:id/employment-types
  // Creates a new employment type in the workspace.
  // ===========================================================================
  @Post(':id/employment-types')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['employmentType:create'],
  })
  @AuthEndpoint({
    summary: 'Create a new employment type in the workspace',
    responseType: EmploymentTypeResponseDto,
    responseDesc: 'Employment type created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async createEmploymentType(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Body() dto: CreateEmploymentTypeDto,
  ): Promise<EmploymentTypeResponseDto> {
    const employmentType = await this.createEmploymentTypeUseCase.execute(
      workspaceId,
      dto.name,
      dto.description,
    );
    return new EmploymentTypeResponseDto(employmentType);
  }

  // ===========================================================================
  // [GET] /workspaces/:id/employment-types
  // Retrieves a list of all employment types in the workspace.
  // ===========================================================================
  @Get(':id/employment-types')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: [],
  })
  @AuthEndpoint({
    summary: 'Get all employment types in the workspace',
    responseType: EmploymentTypeResponseDto,
    responseDesc: 'Employment types retrieved successfully',
    isProtected: true,
  })
  async getEmploymentTypes(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Query() query: GetEmploymentTypesQueryDto,
  ): Promise<EmploymentTypeResponseDto[]> {
    const employmentTypes = await this.getEmploymentTypesUseCase.execute(
      workspaceId,
      query.search,
    );
    return employmentTypes.map((et) => new EmploymentTypeResponseDto(et));
  }

  // ===========================================================================
  // [PUT] /workspaces/:id/employment-types/:employmentTypeId
  // Updates an existing employment type.
  // ===========================================================================
  @Put(':id/employment-types/:employmentTypeId')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['employmentType:update'],
  })
  @AuthEndpoint({
    summary: 'Update an employment type',
    responseType: EmploymentTypeResponseDto,
    responseDesc: 'Employment type updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async updateEmploymentType(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Param('employmentTypeId') employmentTypeId: string,
    @Body() dto: UpdateEmploymentTypeDto,
  ): Promise<EmploymentTypeResponseDto> {
    const employmentType = await this.updateEmploymentTypeUseCase.execute(
      employmentTypeId,
      dto.name,
      dto.description,
    );
    return new EmploymentTypeResponseDto(employmentType);
  }

  // ===========================================================================
  // [DELETE] /workspaces/:id/employment-types/:employmentTypeId
  // Deletes an employment type.
  // ===========================================================================
  @Delete(':id/employment-types/:employmentTypeId')
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'id',
    permissions: ['employmentType:delete'],
  })
  @AuthEndpoint({
    summary: 'Delete an employment type',
    responseDesc: 'Employment type deleted successfully',
    isProtected: true,
  })
  async deleteEmploymentType(
    @Request() req: RequestWithUser,
    @Param('id') workspaceId: string,
    @Param('employmentTypeId') employmentTypeId: string,
  ): Promise<void> {
    await this.deleteEmploymentTypeUseCase.execute(employmentTypeId);
  }
}
