import { SystemConfig } from '@/domain/model/system-config';

export interface ISystemConfigRepository {
  findByKey(key: string): Promise<SystemConfig | null>;
  createOrUpdate(
    key: string,
    value: Record<string, unknown>,
    description?: string,
  ): Promise<SystemConfig>;
}
