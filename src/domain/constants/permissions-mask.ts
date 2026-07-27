export enum PermissionFlag {
  COMMENT_CREATE = 1 << 0,
  COMMENT_DELETE = 1 << 1,
  DEPARTMENT_CREATE = 1 << 2,
  DEPARTMENT_DELETE = 1 << 3,
  DEPARTMENT_READ = 1 << 4,
  DEPARTMENT_UPDATE = 1 << 5,
  GROUP_CREATE = 1 << 6,
  GROUP_DELETE = 1 << 7,
  GROUP_READ = 1 << 8,
  GROUP_UPDATE = 1 << 9,
  MEMBER_READ = 1 << 10,
  PROJECT_CREATE = 1 << 11,
  PROJECT_DELETE = 1 << 12,
  PROJECT_INVITE = 1 << 13,
  PROJECT_UPDATE = 1 << 14,
  ROLE_CREATE = 1 << 15,
  ROLE_DELETE = 1 << 16,
  ROLE_READ = 1 << 17,
  ROLE_UPDATE = 1 << 18,
  TASK_CREATE = 1 << 19,
  TASK_DELETE = 1 << 20,
  TASK_UPDATE = 1 << 21,
  TEAM_ASSIGN = 1 << 22,
  TEAM_CREATE = 1 << 23,
  TEAM_DELETE = 1 << 24,
  TEAM_READ = 1 << 25,
  TEAM_UPDATE = 1 << 26,
  WORKSPACE_DELETE = 1 << 27,
  WORKSPACE_INVITE = 1 << 28,
  WORKSPACE_UPDATE = 1 << 29,
}

export const PermissionMapping: Record<string, number> = {
  'comment:create': PermissionFlag.COMMENT_CREATE,
  'comment:delete': PermissionFlag.COMMENT_DELETE,
  'department:create': PermissionFlag.DEPARTMENT_CREATE,
  'department:delete': PermissionFlag.DEPARTMENT_DELETE,
  'department:read': PermissionFlag.DEPARTMENT_READ,
  'department:update': PermissionFlag.DEPARTMENT_UPDATE,
  'group:create': PermissionFlag.GROUP_CREATE,
  'group:delete': PermissionFlag.GROUP_DELETE,
  'group:read': PermissionFlag.GROUP_READ,
  'group:update': PermissionFlag.GROUP_UPDATE,
  'member:read': PermissionFlag.MEMBER_READ,
  'project:create': PermissionFlag.PROJECT_CREATE,
  'project:delete': PermissionFlag.PROJECT_DELETE,
  'project:invite': PermissionFlag.PROJECT_INVITE,
  'project:update': PermissionFlag.PROJECT_UPDATE,
  'role:create': PermissionFlag.ROLE_CREATE,
  'role:delete': PermissionFlag.ROLE_DELETE,
  'role:read': PermissionFlag.ROLE_READ,
  'role:update': PermissionFlag.ROLE_UPDATE,
  'task:create': PermissionFlag.TASK_CREATE,
  'task:delete': PermissionFlag.TASK_DELETE,
  'task:update': PermissionFlag.TASK_UPDATE,
  'team:assign': PermissionFlag.TEAM_ASSIGN,
  'team:create': PermissionFlag.TEAM_CREATE,
  'team:delete': PermissionFlag.TEAM_DELETE,
  'team:read': PermissionFlag.TEAM_READ,
  'team:update': PermissionFlag.TEAM_UPDATE,
  'workspace:delete': PermissionFlag.WORKSPACE_DELETE,
  'workspace:invite': PermissionFlag.WORKSPACE_INVITE,
  'workspace:update': PermissionFlag.WORKSPACE_UPDATE,
};

export function permissionsToBitmask(permissions: string[]): number {
  return permissions.reduce((mask, perm) => {
    const flag = PermissionMapping[perm];
    if (flag) {
      return mask | flag;
    }
    return mask;
  }, 0);
}

export function hasPermission(
  bitmask: number,
  requiredPermissions: string[],
): boolean {
  const requiredMask = permissionsToBitmask(requiredPermissions);
  if (requiredMask === 0 && requiredPermissions.length > 0) {
    return false;
  }
  return (bitmask & requiredMask) === requiredMask;
}
