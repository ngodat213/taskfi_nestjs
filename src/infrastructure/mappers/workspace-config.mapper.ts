import { Prisma } from '@prisma/client';

import { WorkspaceConfig } from '@/domain/model/workspace-config';

export class WorkspaceConfigMapper {
  static toDomain(
    raw: Prisma.WorkspaceConfigGetPayload<Record<string, never>>,
  ): WorkspaceConfig {
    const wc = new WorkspaceConfig();
    wc.workspaceId = raw.workspaceId;
    wc.issueTypes =
      (raw.issueTypes as unknown as WorkspaceConfig['issueTypes']) ?? [];
    wc.statuses =
      (raw.statuses as unknown as WorkspaceConfig['statuses']) ?? [];
    wc.createdAt = raw.createdAt;
    wc.updatedAt = raw.updatedAt;
    return wc;
  }
}
