import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';
import {
  EmploymentTypeDocument,
  EmploymentTypeEntity,
} from '@/infrastructure/schemas/employmentType.schema';

@Injectable()
export class EmploymentTypeRepository implements IEmploymentTypeRepository {
  constructor(
    @InjectModel(EmploymentTypeEntity.name)
    private readonly employmentTypeModel: Model<EmploymentTypeDocument>,
  ) {}

  private toDomain(doc: EmploymentTypeDocument): EmploymentType {
    const employmentType = new EmploymentType();
    employmentType.id = doc._id.toString();
    employmentType.workspaceId = doc.workspace_id.toString();
    employmentType.name = doc.name;
    employmentType.description = doc.description;
    employmentType.createdAt = doc.createdAt;
    employmentType.updatedAt = doc.updatedAt;
    employmentType.deletedAt = doc.deletedAt;
    return employmentType;
  }

  async insert(employmentType: EmploymentType): Promise<EmploymentType> {
    const created = new this.employmentTypeModel({
      workspace_id: employmentType.workspaceId,
      name: employmentType.name,
      description: employmentType.description,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<EmploymentType | null> {
    const doc = await this.employmentTypeModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<EmploymentType[]> {
    const query: Record<string, unknown> = {
      workspace_id: workspaceId,
      deletedAt: null,
    };
    if (typeof search === 'string' && search.trim() !== '') {
      query.name = { $regex: search, $options: 'i' };
    }
    const docs = await this.employmentTypeModel
      .find(query)
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async update(
    id: string,
    employmentType: Partial<EmploymentType>,
  ): Promise<EmploymentType | null> {
    const updateData: Record<string, unknown> = {};
    if (employmentType.name !== undefined) {
      updateData.name = employmentType.name;
    }
    if (employmentType.description !== undefined) {
      updateData.description = employmentType.description;
    }

    const updatedDoc = await this.employmentTypeModel
      .findOneAndUpdate(
        { _id: id, deletedAt: null },
        { $set: updateData },
        { new: true },
      )
      .exec();

    return updatedDoc ? this.toDomain(updatedDoc) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.employmentTypeModel
      .updateOne(
        { _id: id, deletedAt: null },
        { $set: { deletedAt: new Date() } },
      )
      .exec();
  }
}
