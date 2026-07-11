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
  createWorkspace(
    dto: CreateWorkspaceDto,
    req: RequestWithUser,
  ): Promise<WorkspaceResponseDto>;
  getWorkspaces(
    req: RequestWithUser,
    query: GetWorkspacesQueryDto,
  ): Promise<PaginationDto<WorkspaceResponseDto>>;
  deleteWorkspace(id: string): Promise<void>;
  updateWorkspace(
    id: string,
    dto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto>;

  inviteMember(
    id: string,
    dto: InviteWorkspaceMemberDto,
    req: RequestWithUser,
  ): Promise<WorkspaceMemberResponseDto>;
  createRole(
    req: RequestWithUser,
    workspaceId: string,
    dto: CreateRoleDto,
  ): Promise<RoleResponseDto>;
  getRoles(
    req: RequestWithUser,
    workspaceId: string,
    query: GetRolesQueryDto,
  ): Promise<PaginationDto<RoleResponseDto>>;
  updateRole(
    req: RequestWithUser,
    workspaceId: string,
    roleId: string,
    dto: UpdateRoleDto,
  ): Promise<RoleResponseDto>;
  deleteRole(
    req: RequestWithUser,
    workspaceId: string,
    roleId: string,
  ): Promise<void>;
  getMembers(
    req: RequestWithUser,
    workspaceId: string,
    query: GetMembersQueryDto,
  ): Promise<PaginationDto<WorkspaceMemberResponseDto>>;
  createDepartment(
    req: RequestWithUser,
    workspaceId: string,
    dto: CreateDepartmentDto,
  ): Promise<DepartmentResponseDto>;
  getDepartments(
    req: RequestWithUser,
    workspaceId: string,
    query: GetDepartmentsQueryDto,
  ): Promise<DepartmentResponseDto[]>;
  updateDepartment(
    req: RequestWithUser,
    workspaceId: string,
    departmentId: string,
    dto: UpdateDepartmentDto,
  ): Promise<DepartmentResponseDto>;
  deleteDepartment(
    req: RequestWithUser,
    workspaceId: string,
    departmentId: string,
  ): Promise<void>;
  createEmploymentType(
    req: RequestWithUser,
    workspaceId: string,
    dto: CreateEmploymentTypeDto,
  ): Promise<EmploymentTypeResponseDto>;
  getEmploymentTypes(
    req: RequestWithUser,
    workspaceId: string,
    query: GetEmploymentTypesQueryDto,
  ): Promise<EmploymentTypeResponseDto[]>;
  updateEmploymentType(
    req: RequestWithUser,
    workspaceId: string,
    employmentTypeId: string,
    dto: UpdateEmploymentTypeDto,
  ): Promise<EmploymentTypeResponseDto>;
  deleteEmploymentType(
    req: RequestWithUser,
    workspaceId: string,
    employmentTypeId: string,
  ): Promise<void>;
  updateMyStatus(
    req: RequestWithUser,
    workspaceId: string,
    dto: { status: 'active' | 'rejected' },
  ): Promise<{ status: string; message: string } | WorkspaceMemberResponseDto>;
  updateWorkspaceMember(
    workspaceId: string,
    userId: string,
    dto: UpdateWorkspaceMemberDto,
  ): Promise<WorkspaceMemberResponseDto>;
  removeWorkspaceMember(
    workspaceId: string,
    userId: string,
  ): Promise<{ status: string; message: string }>;
}
