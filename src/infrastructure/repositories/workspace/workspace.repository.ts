import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Workspace } from '@/domain/model/workspace';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import {
  WorkspaceDocument,
  WorkspaceEntity,
} from '@/infrastructure/schemas/workspace.schema';

@Injectable()
export class WorkspaceRepository implements IWorkspaceRepository {
  constructor(
    @InjectModel(WorkspaceEntity.name)
    private readonly workspaceModel: Model<WorkspaceDocument>,
  ) {}

  private toDomain(doc: WorkspaceDocument): Workspace {
    const workspace = new Workspace();
    workspace.id = doc._id.toString();
    workspace.name = doc.name;
    workspace.ownerId = doc.ownerId;
    workspace.description = doc.description;
    workspace.logoPublicId = doc.logo_public_id;
    workspace.createdAt = doc.createdAt;
    workspace.updatedAt = doc.updatedAt;
    workspace.deletedAt = doc.deletedAt;
    return workspace;
  }

  async insert(workspace: Workspace): Promise<Workspace> {
    const created = new this.workspaceModel({
      name: workspace.name,
      ownerId: workspace.ownerId,
      description: workspace.description,
      logo_public_id: workspace.logoPublicId,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Workspace | null> {
    const doc = await this.workspaceModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findAll(): Promise<Workspace[]> {
    const docs = await this.workspaceModel.find({ deletedAt: null }).exec();
    return docs.map((d) => this.toDomain(d));
  }

  async findByIdsWithPagination(
    ids: string[],
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Workspace[]; total: number }> {
    const query: Record<string, unknown> = {
      _id: { $in: ids },
      deletedAt: null,
    };

    if (search !== undefined && search !== null && search !== '') {
      query['name'] = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;

    const [workspaces, total] = await Promise.all([
      this.workspaceModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.workspaceModel.countDocuments(query).exec(),
    ]);

    return {
      data: workspaces.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async update(workspace: Workspace): Promise<Workspace> {
    const updated = await this.workspaceModel
      .findByIdAndUpdate(
        workspace.id,
        {
          name: workspace.name,
          description: workspace.description,
          logo_public_id: workspace.logoPublicId,
        },
        { returnDocument: 'after' },
      )
      .exec();
    if (!updated) {
      throw new Error('workspace.error.NOT_FOUND');
    }
    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.workspaceModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
    return result.modifiedCount === 1;
  }
}
