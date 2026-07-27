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
    const statuses = entity.statuses
      ?.map((s) => ({
        id: s.id,
        key: s.key,
        no: s.no,
        name: s.name,
        color: s.color,
        category: s.category,
        isDefault: s.isDefault,
      }))
      .sort((a, b) => (a.no ?? 0) - (b.no ?? 0));

    const issueTypes = entity.issue_types
      ?.map((t) => ({
        id: t.id,
        key: t.key,
        no: t.no,
        name: t.name,
        icon: t.icon,
        isSubtask: t.isSubtask,
        isDefault: t.isDefault,
      }))
      .sort((a, b) => (a.no ?? 0) - (b.no ?? 0));

    const priorities = entity.priorities
      ?.map((p) => ({
        id: p.id,
        key: p.key,
        no: p.no,
        name: p.name,
        color: p.color,
        icon: p.icon,
        isDefault: p.isDefault,
      }))
      .sort((a, b) => (a.no ?? 0) - (b.no ?? 0));

    const linkTypes = entity.link_types?.map((l) => ({
      type: l.type,
      inverseType: l.inverseType,
      inwardLabel: l.inwardLabel,
      outwardLabel: l.outwardLabel,
    }));

    return {
      workspaceId: entity.workspace_id.toString(),
      statuses,
      issueTypes,
      priorities,
      linkTypes,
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
    if (config.priorities) {
      updateData.priorities = config.priorities;
    }
    if (config.linkTypes) {
      updateData.link_types = config.linkTypes;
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
