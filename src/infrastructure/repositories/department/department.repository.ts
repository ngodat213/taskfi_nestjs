import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import {
  DepartmentDocument,
  DepartmentEntity,
} from '@/infrastructure/schemas/department.schema';

@Injectable()
export class DepartmentRepository implements IDepartmentRepository {
  constructor(
    @InjectModel(DepartmentEntity.name)
    private readonly departmentModel: Model<DepartmentDocument>,
  ) {}

  private toDomain(doc: DepartmentDocument): Department {
    const department = new Department();
    department.id = doc._id.toString();
    department.workspaceId = doc.workspace_id.toString();
    department.name = doc.name;
    department.description = doc.description;
    department.createdAt = doc.createdAt;
    department.updatedAt = doc.updatedAt;
    department.deletedAt = doc.deletedAt;
    return department;
  }

  async insert(department: Department): Promise<Department> {
    const created = new this.departmentModel({
      workspace_id: department.workspaceId,
      name: department.name,
      description: department.description,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Department | null> {
    const doc = await this.departmentModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByWorkspaceId(
    workspaceId: string,
    search?: string,
  ): Promise<Department[]> {
    const query: Record<string, unknown> = {
      workspace_id: workspaceId,
      deletedAt: null,
    };
    if (typeof search === 'string' && search.trim() !== '') {
      query.name = { $regex: search, $options: 'i' };
    }
    const docs = await this.departmentModel
      .find(query)
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async update(
    id: string,
    departmentData: Partial<Department>,
  ): Promise<Department | null> {
    const updated = await this.departmentModel
      .findByIdAndUpdate(id, departmentData, { returnDocument: 'after' })
      .exec();
    return updated ? this.toDomain(updated) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.departmentModel
      .findByIdAndUpdate(id, { deletedAt: new Date() })
      .exec();
  }
}
