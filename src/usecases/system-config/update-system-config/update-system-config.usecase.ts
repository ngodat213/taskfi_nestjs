import { SystemConfig } from '@/domain/model/system-config';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';

export class UpdateSystemConfigUseCase {
  constructor(
    private readonly systemConfigRepository: ISystemConfigRepository,
  ) {}

  async execute(
    key: string,
    value: Record<string, unknown>,
    description?: string,
  ): Promise<SystemConfig> {
    return this.systemConfigRepository.createOrUpdate(key, value, description);
  }
}
