import { Cache } from 'cache-manager';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
  PERMISSIONS_KEY,
  PermissionRequirement,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { ProjectMemberRepository } from '@/infrastructure/repositories/project-member/project-member.repository';
import { ProjectRepository } from '@/infrastructure/repositories/project/project.repository';
import { RoleRepository } from '@/infrastructure/repositories/role/role.repository';
import { WorkspaceMemberRepository } from '@/infrastructure/repositories/workspace-member/workspace-member.repository';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private workspaceMemberRepository: WorkspaceMemberRepository,
    private projectMemberRepository: ProjectMemberRepository,
    private roleRepository: RoleRepository,
    private projectRepository: ProjectRepository,
    private issueRepository: IssueRepositoryImpl,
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

    const cacheKey = `permissions:${user.id}:${scope}:${resourceId}`;
    let userPermissions = await this.cacheManager.get<string[]>(cacheKey);

    if (!userPermissions) {
      userPermissions = await this.fetchPermissionsFromDb(
        user.id,
        resourceId,
        scope,
      );
      await this.cacheManager.set(cacheKey, userPermissions);
    }

    // Determine if user has all required permissions
    const hasPermission = requiredPermissions.every((perm) =>
      userPermissions.includes(perm),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Missing required permissions: ${requiredPermissions.join(', ')}`,
      );
    }

    return true;
  }

  private async fetchPermissionsFromDb(
    userId: string,
    resourceId: string,
    scope: ResourceScope,
  ): Promise<string[]> {
    if (scope === ResourceScope.WORKSPACE) {
      const member =
        await this.workspaceMemberRepository.findByWorkspaceAndUser(
          resourceId,
          userId,
        );
      if (!member) {
        return [];
      }

      const role = await this.roleRepository.findById(member.roleId);
      return role?.permissions || [];
    }

    if (scope === ResourceScope.PROJECT) {
      const project = await this.projectRepository.findById(resourceId);
      if (!project) {
        return [];
      }

      let combinedPermissions: string[] = [];

      // Get Workspace Role Permissions
      const workspaceMember =
        await this.workspaceMemberRepository.findByWorkspaceAndUser(
          project.workspaceId,
          userId,
        );
      if (workspaceMember) {
        const workspaceRole = await this.roleRepository.findById(
          workspaceMember.roleId,
        );
        if (workspaceRole?.permissions) {
          combinedPermissions = [
            ...combinedPermissions,
            ...workspaceRole.permissions,
          ];
        }
      }

      // Get Project Role Permissions
      const projectMember =
        await this.projectMemberRepository.findByProjectAndUser(
          resourceId,
          userId,
        );
      if (projectMember) {
        const projectRole = await this.roleRepository.findById(
          projectMember.roleId,
        );
        if (projectRole?.permissions) {
          combinedPermissions = [
            ...combinedPermissions,
            ...projectRole.permissions,
          ];
        }
      }

      return Array.from(new Set(combinedPermissions)); // unique permissions
    }

    if (scope === ResourceScope.ISSUE) {
      const issue = await this.issueRepository.findById(resourceId);
      if (!issue) {
        return [];
      }
      return this.fetchPermissionsFromDb(
        userId,
        issue.projectId,
        ResourceScope.PROJECT,
      );
    }

    return [];
  }
}
