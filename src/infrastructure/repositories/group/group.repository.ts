import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Group } from '@/domain/model/group';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import {
  GroupDocument,
  GroupEntity as GroupSchemaClass,
} from '@/infrastructure/schemas/group.schema';

@Injectable()
export class GroupRepository implements IGroupRepository {
  constructor(
    @InjectModel(GroupSchemaClass.name)
    private readonly groupModel: Model<GroupDocument>,
  ) {}

  private mapToDomain(doc: GroupDocument): Group {
    const group = new Group();
    group.id = doc._id.toString();
    group.workspaceId = doc.workspace_id.toString();
    group.name = doc.name;
    group.description = doc.description;
    group.logoPublicId = doc.logo_public_id;
    group.createdAt = doc.createdAt;
    group.updatedAt = doc.updatedAt;
    group.deletedAt = doc.deleted_at;
    return group;
  }

  async insert(group: Group): Promise<Group> {
    const created = new this.groupModel({
      workspace_id: new Types.ObjectId(group.workspaceId),
      name: group.name,
      description: group.description,
      logo_public_id: group.logoPublicId,
    });
    const saved = await created.save();
    return this.mapToDomain(saved);
  }

  async findById(id: string): Promise<Group | null> {
    const doc = await this.groupModel
      .findOne({ _id: new Types.ObjectId(id), deleted_at: null })
      .exec();
    return doc ? this.mapToDomain(doc) : null;
  }

  async findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<Group[]> {
    interface GroupQuery {
      workspace_id: Types.ObjectId;
      deleted_at: null;
      name?: { $regex: string; $options: string };
    }

    const query: GroupQuery = {
      workspace_id: new Types.ObjectId(workspaceId),
      deleted_at: null,
    };

    if (search !== undefined && search !== null && search !== '') {
      query.name = { $regex: search, $options: 'i' };
    }

    const docs = await this.groupModel.find(query).exec();
    return docs.map((doc) => this.mapToDomain(doc));
  }

  async update(id: string, group: Partial<Group>): Promise<Group | null> {
    const updateData: Partial<GroupSchemaClass> = {};
    if (group.name !== undefined) {
      updateData.name = group.name;
    }
    if (group.description !== undefined) {
      updateData.description = group.description;
    }
    if (group.logoPublicId !== undefined) {
      updateData.logo_public_id = group.logoPublicId;
    }

    const doc = await this.groupModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), deleted_at: null },
        { $set: updateData },
        { returnDocument: 'after' },
      )
      .exec();
    return doc ? this.mapToDomain(doc) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.groupModel
      .updateOne(
        { _id: new Types.ObjectId(id) },
        { $set: { deleted_at: new Date() } },
      )
      .exec();
  }
}
