import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { hasPermission } from '@/domain/constants/permissions-mask';
import {
  PERMISSIONS_KEY,
  PermissionRequirement,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { ProjectRepository } from '@/infrastructure/repositories/project/project.repository';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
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

    const wp = user.wp || {};
    const pp = user.pp || {};

    let userMask = 0;

    if (scope === ResourceScope.WORKSPACE) {
      userMask = wp[resourceId] || 0;
    } else if (scope === ResourceScope.PROJECT) {
      const project = await this.projectRepository.findById(resourceId);
      if (!project) {
        throw new ForbiddenException('Project not found');
      }
      userMask = (wp[project.workspaceId] || 0) | (pp[resourceId] || 0);
    } else if (scope === ResourceScope.ISSUE) {
      const issue = await this.issueRepository.findById(resourceId);
      if (!issue) {
        throw new ForbiddenException('Issue not found');
      }
      const project = await this.projectRepository.findById(issue.projectId);
      if (!project) {
        throw new ForbiddenException('Project not found');
      }
      userMask = (wp[project.workspaceId] || 0) | (pp[issue.projectId] || 0);
    }

    if (!hasPermission(userMask, requiredPermissions)) {
      throw new ForbiddenException(
        `Missing required permissions: ${requiredPermissions.join(', ')}`,
      );
    }

    return true;
  }
}
