import { PaginationDto } from '@/common/dto/pagination.dto';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { DepartmentResponseDto } from '@/infrastructure/controllers/workspace/dto/common/department-response.dto';
import { EmploymentTypeResponseDto } from '@/infrastructure/controllers/workspace/dto/common/employment-type-response.dto';
import { RoleResponseDto } from '@/infrastructure/controllers/workspace/dto/common/role-response.dto';
import { WorkspaceMemberResponseDto } from '@/infrastructure/controllers/workspace/dto/common/workspace-member-response.dto';
import { WorkspaceResponseDto } from '@/infrastructure/controllers/workspace/dto/common/workspace-response.dto';
import { CreateDepartmentDto } from '@/infrastructure/controllers/workspace/dto/create-department/create-department.dto';
import { CreateEmploymentTypeDto } from '@/infrastructure/controllers/workspace/dto/create-employment-type/create-employment-type.dto';
import { CreateRoleDto } from '@/infrastructure/controllers/workspace/dto/create-role/create-role.dto';
import { CreateWorkspaceDto } from '@/infrastructure/controllers/workspace/dto/create-workspace/create-workspace.dto';
import { GetDepartmentsQueryDto } from '@/infrastructure/controllers/workspace/dto/get-departments/get-departments-query.dto';
import { GetEmploymentTypesQueryDto } from '@/infrastructure/controllers/workspace/dto/get-employment-types/get-employment-types-query.dto';
import { GetRolesQueryDto } from '@/infrastructure/controllers/workspace/dto/get-roles/get-roles-query.dto';
import { GetMembersQueryDto } from '@/infrastructure/controllers/workspace/dto/get-workspace-members/get-members-query.dto';
import { GetWorkspacesQueryDto } from '@/infrastructure/controllers/workspace/dto/get-workspaces/get-workspaces-query.dto';
import { InviteWorkspaceMemberDto } from '@/infrastructure/controllers/workspace/dto/invite-workspace-member/invite-workspace-member.dto';
import { UpdateDepartmentDto } from '@/infrastructure/controllers/workspace/dto/update-department/update-department.dto';
import { UpdateEmploymentTypeDto } from '@/infrastructure/controllers/workspace/dto/update-employment-type/update-employment-type.dto';
import { UpdateRoleDto } from '@/infrastructure/controllers/workspace/dto/update-role/update-role.dto';
import { UpdateWorkspaceMemberDto } from '@/infrastructure/controllers/workspace/dto/update-workspace-member/update-workspace-member.dto';
import { UpdateWorkspaceDto } from '@/infrastructure/controllers/workspace/dto/update-workspace/update-workspace.dto';

export interface IWorkspaceController {
  /**
   * Creates a new workspace for the current user.
   *
   * @param dto - The payload containing the required data to create a new workspace (e.g., name, description).
   * @param req - The HTTP request object containing the authenticated user's context.
   * @returns A promise that resolves to the newly created `WorkspaceResponseDto`.
   * @throws {BadRequestException} If the provided data fails validation.
   */
  createWorkspace(
    dto: CreateWorkspaceDto,
    req: RequestWithUser,
  ): Promise<WorkspaceResponseDto>;

  /**
   * Retrieves a paginated list of all workspaces where the current user is a member.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param query - The pagination parameters (e.g., page, limit) and optional filters.
   * @returns A promise that resolves to a `PaginationDto` containing an array of `WorkspaceResponseDto`.
   */
  getWorkspaces(
    req: RequestWithUser,
    query: GetWorkspacesQueryDto,
  ): Promise<PaginationDto<WorkspaceResponseDto>>;

  /**
   * Permanently deletes a workspace by its unique identifier.
   *
   * @param id - The unique identifier of the workspace to be deleted.
   * @returns A promise that resolves when the workspace has been successfully deleted.
   * @throws {NotFoundException} If the workspace with the specified ID cannot be found.
   * @throws {ForbiddenException} If the user lacks the required permissions to delete the workspace.
   */
  deleteWorkspace(id: string): Promise<void>;

  /**
   * Updates the details of an existing workspace.
   *
   * @param id - The unique identifier of the workspace to be updated.
   * @param dto - The payload containing the fields to update (e.g., new name, updated description).
   * @returns A promise that resolves to the updated `WorkspaceResponseDto`.
   * @throws {NotFoundException} If the workspace with the specified ID cannot be found.
   * @throws {BadRequestException} If the update payload fails validation.
   */
  updateWorkspace(
    id: string,
    dto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto>;

  /**
   * Sends an invitation to a user to join the specified workspace.
   *
   * @param id - The unique identifier of the target workspace.
   * @param dto - The payload containing the invitee's information (e.g., email) and assigned role.
   * @param req - The HTTP request object containing the authenticated user's context.
   * @returns A promise that resolves to a `WorkspaceMemberResponseDto` representing the pending or added member.
   * @throws {NotFoundException} If the workspace or the invited user cannot be found.
   * @throws {ConflictException} If the user is already a member of the workspace.
   */
  inviteMember(
    id: string,
    dto: InviteWorkspaceMemberDto,
    req: RequestWithUser,
  ): Promise<WorkspaceMemberResponseDto>;

  /**
   * Creates a new custom role within a specific workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace where the role will be created.
   * @param dto - The payload defining the new role's properties (e.g., name, permissions).
   * @returns A promise that resolves to the newly created `RoleResponseDto`.
   * @throws {BadRequestException} If the provided role data is invalid or missing required fields.
   */
  createRole(
    req: RequestWithUser,
    workspaceId: string,
    dto: CreateRoleDto,
  ): Promise<RoleResponseDto>;

  /**
   * Retrieves a paginated list of all roles available in the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param query - The pagination parameters (page, limit) to control the list size.
   * @returns A promise that resolves to a `PaginationDto` containing an array of `RoleResponseDto`.
   */
  getRoles(
    req: RequestWithUser,
    workspaceId: string,
    query: GetRolesQueryDto,
  ): Promise<PaginationDto<RoleResponseDto>>;

  /**
   * Updates an existing role's properties or permissions within a workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace containing the role.
   * @param roleId - The unique identifier of the role to be updated.
   * @param dto - The payload containing the updated role properties or permissions.
   * @returns A promise that resolves to the updated `RoleResponseDto`.
   * @throws {NotFoundException} If the role cannot be found in the specified workspace.
   */
  updateRole(
    req: RequestWithUser,
    workspaceId: string,
    roleId: string,
    dto: UpdateRoleDto,
  ): Promise<RoleResponseDto>;

  /**
   * Deletes a role from the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace containing the role.
   * @param roleId - The unique identifier of the role to be deleted.
   * @returns A promise that resolves when the role is successfully deleted.
   * @throws {NotFoundException} If the role cannot be found.
   * @throws {ConflictException} If the role is currently assigned to active members and cannot be safely deleted.
   */
  deleteRole(
    req: RequestWithUser,
    workspaceId: string,
    roleId: string,
  ): Promise<void>;

  /**
   * Retrieves a paginated list of all members currently belonging to the workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param query - The pagination and filtering parameters for the member list.
   * @returns A promise that resolves to a `PaginationDto` containing an array of `WorkspaceMemberResponseDto`.
   */
  getMembers(
    req: RequestWithUser,
    workspaceId: string,
    query: GetMembersQueryDto,
  ): Promise<PaginationDto<WorkspaceMemberResponseDto>>;

  /**
   * Creates a new department within the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param dto - The payload defining the new department (e.g., name, description, manager).
   * @returns A promise that resolves to the created `DepartmentResponseDto`.
   * @throws {BadRequestException} If the payload data is invalid.
   */
  createDepartment(
    req: RequestWithUser,
    workspaceId: string,
    dto: CreateDepartmentDto,
  ): Promise<DepartmentResponseDto>;

  /**
   * Retrieves all departments belonging to the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param query - The query parameters used for filtering or searching departments.
   * @returns A promise that resolves to an array of `DepartmentResponseDto`.
   */
  getDepartments(
    req: RequestWithUser,
    workspaceId: string,
    query: GetDepartmentsQueryDto,
  ): Promise<DepartmentResponseDto[]>;

  /**
   * Updates the details of an existing department within a workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace containing the department.
   * @param departmentId - The unique identifier of the department to update.
   * @param dto - The payload containing the updated department fields.
   * @returns A promise that resolves to the updated `DepartmentResponseDto`.
   * @throws {NotFoundException} If the department cannot be found.
   */
  updateDepartment(
    req: RequestWithUser,
    workspaceId: string,
    departmentId: string,
    dto: UpdateDepartmentDto,
  ): Promise<DepartmentResponseDto>;

  /**
   * Deletes a department from the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace containing the department.
   * @param departmentId - The unique identifier of the department to delete.
   * @returns A promise that resolves when the department is successfully deleted.
   * @throws {NotFoundException} If the department cannot be found.
   */
  deleteDepartment(
    req: RequestWithUser,
    workspaceId: string,
    departmentId: string,
  ): Promise<void>;

  /**
   * Creates a new employment type (e.g., Full-Time, Contract) within a workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param dto - The payload defining the employment type properties.
   * @returns A promise that resolves to the created `EmploymentTypeResponseDto`.
   * @throws {BadRequestException} If the payload fails validation.
   */
  createEmploymentType(
    req: RequestWithUser,
    workspaceId: string,
    dto: CreateEmploymentTypeDto,
  ): Promise<EmploymentTypeResponseDto>;

  /**
   * Retrieves all employment types configured for the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the target workspace.
   * @param query - The query parameters for filtering employment types.
   * @returns A promise that resolves to an array of `EmploymentTypeResponseDto`.
   */
  getEmploymentTypes(
    req: RequestWithUser,
    workspaceId: string,
    query: GetEmploymentTypesQueryDto,
  ): Promise<EmploymentTypeResponseDto[]>;

  /**
   * Updates an existing employment type's configuration within a workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace containing the employment type.
   * @param employmentTypeId - The unique identifier of the employment type to update.
   * @param dto - The payload containing the fields to update.
   * @returns A promise that resolves to the updated `EmploymentTypeResponseDto`.
   * @throws {NotFoundException} If the employment type cannot be found.
   */
  updateEmploymentType(
    req: RequestWithUser,
    workspaceId: string,
    employmentTypeId: string,
    dto: UpdateEmploymentTypeDto,
  ): Promise<EmploymentTypeResponseDto>;

  /**
   * Deletes an employment type from the specified workspace.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace containing the employment type.
   * @param employmentTypeId - The unique identifier of the employment type to delete.
   * @returns A promise that resolves when the employment type is successfully deleted.
   * @throws {NotFoundException} If the employment type cannot be found.
   * @throws {ConflictException} If the employment type is currently assigned to members.
   */
  deleteEmploymentType(
    req: RequestWithUser,
    workspaceId: string,
    employmentTypeId: string,
  ): Promise<void>;

  /**
   * Updates the authenticated user's membership status for the workspace.
   * Often used to accept or reject a workspace invitation.
   *
   * @param req - The HTTP request object containing the authenticated user's context.
   * @param workspaceId - The unique identifier of the workspace.
   * @param dto - The payload containing the new status (e.g., 'active' to accept, 'rejected' to decline).
   * @returns A promise that resolves to either a status message or the updated `WorkspaceMemberResponseDto`.
   * @throws {NotFoundException} If the membership record cannot be found.
   */
  updateMyStatus(
    req: RequestWithUser,
    workspaceId: string,
    dto: { status: 'active' | 'rejected' },
  ): Promise<{ status: string; message: string } | WorkspaceMemberResponseDto>;

  /**
   * Updates the properties, status, or role of a specific member within the workspace.
   * Usually requires admin or owner privileges.
   *
   * @param workspaceId - The unique identifier of the workspace.
   * @param userId - The unique identifier of the user whose membership is being updated.
   * @param dto - The payload containing the fields to update (e.g., new role assignment).
   * @returns A promise that resolves to the updated `WorkspaceMemberResponseDto`.
   * @throws {NotFoundException} If the member cannot be found in the workspace.
   */
  updateWorkspaceMember(
    workspaceId: string,
    userId: string,
    dto: UpdateWorkspaceMemberDto,
  ): Promise<WorkspaceMemberResponseDto>;

  /**
   * Removes a member from the workspace completely.
   * This revokes all their access to the workspace and its resources.
   *
   * @param workspaceId - The unique identifier of the workspace.
   * @param userId - The unique identifier of the user to be removed.
   * @returns A promise that resolves to a status and message confirming the removal.
   * @throws {NotFoundException} If the member cannot be found in the workspace.
   * @throws {ForbiddenException} If the user attempts to remove the sole owner without transferring ownership first.
   */
  removeWorkspaceMember(
    workspaceId: string,
    userId: string,
  ): Promise<{ status: string; message: string }>;
}
