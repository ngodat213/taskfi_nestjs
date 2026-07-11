import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Role } from '@/domain/model/role';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { RoleDocument, RoleEntity } from '@/infrastructure/schemas/role.schema';

@Injectable()
export class RoleRepository implements IRoleRepository {
  constructor(
    @InjectModel(RoleEntity.name)
    private readonly roleModel: Model<RoleDocument>,
  ) {}

  private toDomain(doc: RoleDocument): Role {
    const role = new Role();
    role.id = doc._id.toString();
    role.workspaceId = doc.workspace_id.toString();
    role.name = doc.name;
    role.scope = doc.scope;
    role.description = doc.description;
    role.permissions = doc.permissions || [];
    role.createdAt = doc.createdAt as Date;
    role.updatedAt = doc.updatedAt as Date;
    role.deletedAt = doc.deletedAt;
    return role;
  }

  async insert(role: Role): Promise<Role> {
    const created = new this.roleModel({
      workspace_id: role.workspaceId,
      name: role.name,
      scope: role.scope || 'workspace',
      description: role.description,
      permissions: role.permissions,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Role | null> {
    const doc = await this.roleModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByName(workspaceId: string, name: string): Promise<Role | null> {
    const doc = await this.roleModel
      .findOne({ workspace_id: workspaceId, name, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByWorkspaceId(workspaceId: string): Promise<Role[]> {
    const docs = await this.roleModel
      .find({ workspace_id: workspaceId, deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findWithPagination(
    workspaceId: string,
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Role[]; total: number }> {
    interface RoleQuery {
      workspace_id: string;
      deletedAt: null;
      $or?: Array<{ [key: string]: { $regex: string; $options: string } }>;
    }

    const query: RoleQuery = {
      workspace_id: workspaceId,
      deletedAt: null,
    };

    if (search !== undefined && search !== null && search !== '') {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [roles, total] = await Promise.all([
      this.roleModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.roleModel.countDocuments(query).exec(),
    ]);

    return {
      data: roles.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async update(role: Role): Promise<Role> {
    const updated = await this.roleModel
      .findByIdAndUpdate(
        role.id,
        {
          name: role.name,
          scope: role.scope,
          description: role.description,
          permissions: role.permissions,
        },
        { returnDocument: 'after' },
      )
      .exec();
    if (!updated) {
      throw new Error('role.error.NOT_FOUND');
    }
    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.roleModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
    return result.modifiedCount === 1;
  }
}
