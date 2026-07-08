import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { Workspace } from '@/domain/model/workspace';
import {
  WorkspaceEntity,
  WorkspaceDocument,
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
    workspace.ownerId = doc.owner_id.toString();
    workspace.logoUrl = doc.logo_url;
    workspace.createdAt = doc.createdAt as Date;
    workspace.updatedAt = doc.updatedAt as Date;
    return workspace;
  }

  async insert(workspace: Workspace): Promise<Workspace> {
    const created = new this.workspaceModel({
      name: workspace.name,
      owner_id: workspace.ownerId,
      logo_url: workspace.logoUrl,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Workspace | null> {
    const doc = await this.workspaceModel.findById(id).exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findAll(): Promise<Workspace[]> {
    const docs = await this.workspaceModel.find().exec();
    return docs.map((d) => this.toDomain(d));
  }

  async update(workspace: Workspace): Promise<Workspace> {
    const updated = await this.workspaceModel
      .findByIdAndUpdate(
        workspace.id,
        {
          name: workspace.name,
          owner_id: workspace.ownerId,
          logo_url: workspace.logoUrl,
        },
        { new: true },
      )
      .exec();
    if (!updated) {
      throw new Error('Workspace not found');
    }
    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.workspaceModel.deleteOne({ _id: id }).exec();
    return result.deletedCount === 1;
  }
}
