import { CustomDecorator, SetMetadata } from '@nestjs/common';

export enum ResourceScope {
  WORKSPACE = 'workspace',
  PROJECT = 'project',
  ISSUE = 'issue',
}

export interface PermissionRequirement {
  scope: ResourceScope;
  paramKey: string;
  permissions: string[];
}

export const PERMISSIONS_KEY = 'permissions';

export const RequirePermissions = (
  requirement: PermissionRequirement,
): CustomDecorator<string> => SetMetadata(PERMISSIONS_KEY, requirement);
