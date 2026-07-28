import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { SystemConfig } from '@/domain/model/system-config';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { SystemConfigMapper } from '@/infrastructure/mappers/system-config.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class SystemConfigSqlRepositoryImpl implements ISystemConfigRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByKey(key: string): Promise<SystemConfig | null> {
    const item = await this.prisma.systemConfig.findUnique({
      where: { key },
    });
    return item ? SystemConfigMapper.toDomain(item) : null;
  }

  async createOrUpdate(
    key: string,
    value: Record<string, unknown>,
    description?: string,
  ): Promise<SystemConfig> {
    const jsonVal = JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
    const upserted = await this.prisma.systemConfig.upsert({
      where: { key },
      create: {
        key,
        value: jsonVal,
        description,
      },
      update: {
        value: jsonVal,
        description,
      },
    });
    return SystemConfigMapper.toDomain(upserted);
  }
}
