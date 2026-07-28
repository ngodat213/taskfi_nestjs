import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { WorkspaceConfigMapper } from '@/infrastructure/mappers/workspace-config.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class WorkspaceConfigSqlRepositoryImpl implements IWorkspaceConfigRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByWorkspaceId(
    workspaceId: string,
  ): Promise<WorkspaceConfig | null> {
    const config = await this.prisma.workspaceConfig.findFirst({
      where: { workspaceId },
    });
    return config ? WorkspaceConfigMapper.toDomain(config) : null;
  }

  async createOrUpdate(
    workspaceId: string,
    configData: Partial<WorkspaceConfig>,
  ): Promise<WorkspaceConfig> {
    const issueTypesJson = configData.issueTypes
      ? (JSON.parse(
          JSON.stringify(configData.issueTypes),
        ) as Prisma.InputJsonValue)
      : undefined;
    const statusesJson = configData.statuses
      ? (JSON.parse(
          JSON.stringify(configData.statuses),
        ) as Prisma.InputJsonValue)
      : undefined;

    const upserted = await this.prisma.workspaceConfig.upsert({
      where: { workspaceId },
      create: {
        workspaceId,
        issueTypes: issueTypesJson,
        statuses: statusesJson,
      },
      update: {
        issueTypes: issueTypesJson,
        statuses: statusesJson,
      },
    });
    return WorkspaceConfigMapper.toDomain(upserted);
  }
}
