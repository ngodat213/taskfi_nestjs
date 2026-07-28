import { Prisma } from '@prisma/client';

import { SystemConfig } from '@/domain/model/system-config';

export class SystemConfigMapper {
  static toDomain(
    raw: Prisma.SystemConfigGetPayload<Record<string, never>>,
  ): SystemConfig {
    const sc = new SystemConfig();
    sc.key = raw.key;
    sc.value = raw.value as Record<string, unknown>;
    sc.description = raw.description ?? undefined;
    sc.createdAt = raw.createdAt;
    sc.updatedAt = raw.updatedAt;
    return sc;
  }
}
