import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
  hasPermission,
  permissionsToBitmask,
} from '@/domain/constants/permissions-mask';
import {
  PERMISSIONS_KEY,
  PermissionRequirement,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { IssueSqlRepositoryImpl } from '@/infrastructure/repositories/issue/issue-sql.repository';
import { ProjectMemberSqlRepository } from '@/infrastructure/repositories/project-member/project-member-sql.repository';
import { ProjectSqlRepository } from '@/infrastructure/repositories/project/project-sql.repository';
import { RoleSqlRepository } from '@/infrastructure/repositories/role/role-sql.repository';
import { WorkspaceMemberSqlRepository } from '@/infrastructure/repositories/workspace-member/workspace-member-sql.repository';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private projectRepository: ProjectSqlRepository,
    private issueRepository: IssueSqlRepositoryImpl,
    private workspaceMemberRepository: WorkspaceMemberSqlRepository,
    private projectMemberRepository: ProjectMemberSqlRepository,
    private roleRepository: RoleSqlRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requirement = this.reflector.getAllAndOverride<
      PermissionRequirement | undefined
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (requirement === undefined) {
      return true;
    }

    const { scope, paramKey, permissions: requiredPermissions } = requirement;
    const request = context
      .switchToHttp()
      .getRequest<RequestWithUser & { params: Record<string, string> }>();
    const user = request.user;

    if (user === undefined || user === null) {
      return false;
    }

    const resourceId = request.params[paramKey];
    if (resourceId === undefined || resourceId === '') {
      throw new ForbiddenException(
        'Resource ID not found in request parameters',
      );
    }

    const wp = user.wp || {};
    const pp = user.pp || {};

    let workspaceId = '';
    let projectId = '';

    if (scope === ResourceScope.WORKSPACE) {
      workspaceId = resourceId;
    } else if (scope === ResourceScope.PROJECT) {
      projectId = resourceId;
      const project = await this.projectRepository.findById(projectId);
      if (!project) {
        throw new ForbiddenException('Project not found');
      }
      workspaceId = project.workspaceId;
    } else if (scope === ResourceScope.ISSUE) {
      const issue = await this.issueRepository.findById(resourceId);
      if (!issue) {
        throw new ForbiddenException('Issue not found');
      }
      projectId = issue.projectId;
      const project = await this.projectRepository.findById(projectId);
      if (!project) {
        throw new ForbiddenException('Project not found');
      }
      workspaceId = project.workspaceId;
    }

    // 1. Workspace bitmask calculation
    let workspaceMask = Number(wp[workspaceId] || 0);
    if (workspaceMask === 0 && workspaceId) {
      const wsMember =
        await this.workspaceMemberRepository.findByWorkspaceAndUser(
          workspaceId,
          user.id,
        );
      if (wsMember && wsMember.roleId) {
        const role = await this.roleRepository.findById(wsMember.roleId);
        if (role) {
          workspaceMask = permissionsToBitmask(role.permissions || []);
        }
      }
    }

    // 2. Project bitmask calculation (if scoped to project or issue)
    let projectMask = Number(pp[projectId] || 0);
    if (projectMask === 0 && projectId) {
      const pmMembers = await this.projectMemberRepository.findByUser(user.id);
      const pm = pmMembers.find((m) => m.projectId === projectId);
      if (pm && pm.roleId) {
        const role = await this.roleRepository.findById(pm.roleId);
        if (role) {
          projectMask = permissionsToBitmask(role.permissions || []);
        }
      }
    }

    const userMask = workspaceMask | projectMask;

    if (!hasPermission(userMask, requiredPermissions)) {
      throw new ForbiddenException(
        `Missing required permissions: ${requiredPermissions.join(', ')}`,
      );
    }

    return true;
  }
}
