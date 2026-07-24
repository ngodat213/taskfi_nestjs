import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { WorkspaceConfigEntity } from '@/infrastructure/schemas/workspace-config.schema';

@Injectable()
export class WorkspaceConfigRepositoryImpl implements IWorkspaceConfigRepository {
  constructor(
    @InjectModel(WorkspaceConfigEntity.name)
    private readonly configModel: Model<WorkspaceConfigEntity>,
  ) {}

  private mapToDomain(
    entity: WorkspaceConfigEntity & { _id: unknown },
  ): WorkspaceConfig {
    return {
      workspaceId: entity.workspace_id.toString(),
      statuses: entity.statuses?.map((s) => ({
        name: s.name,
        color: s.color,
        category: s.category,
      })),
      issueTypes: entity.issue_types?.map((t) => ({
        name: t.name,
        icon: t.icon,
      })),
    };
  }

  async findByWorkspaceId(
    workspaceId: string,
  ): Promise<WorkspaceConfig | null> {
    const config = await this.configModel
      .findOne({ workspace_id: new Types.ObjectId(workspaceId) })
      .exec();
    return config ? this.mapToDomain(config) : null;
  }

  async createOrUpdate(
    workspaceId: string,
    config: Partial<WorkspaceConfig>,
  ): Promise<WorkspaceConfig> {
    const updateData: Record<string, unknown> = {};
    if (config.statuses) {
      updateData.statuses = config.statuses;
    }
    if (config.issueTypes) {
      updateData.issue_types = config.issueTypes;
    }

    const updated = await this.configModel
      .findOneAndUpdate(
        { workspace_id: new Types.ObjectId(workspaceId) },
        { $set: updateData },
        { new: true, upsert: true },
      )
      .exec();

    return this.mapToDomain(updated);
  }
}
