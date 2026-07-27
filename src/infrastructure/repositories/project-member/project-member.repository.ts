import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { ProjectMember } from '@/domain/model/project-member';
import { IProjectMemberRepository } from '@/domain/repositories/projectMemberRepository.interface';
import {
  ProjectMemberDocument,
  ProjectMemberEntity,
} from '@/infrastructure/schemas/project-member.schema';

@Injectable()
export class ProjectMemberRepository implements IProjectMemberRepository {
  constructor(
    @InjectModel(ProjectMemberEntity.name)
    private readonly projectMemberModel: Model<ProjectMemberDocument>,
  ) {}

  private toDomain(doc: ProjectMemberDocument): ProjectMember {
    const member = new ProjectMember();
    member.id = doc._id.toString();
    member.projectId = doc.project_id.toString();
    member.userId = doc.user_id.toString();
    member.roleId = doc.role_id.toString();
    member.createdAt = doc.createdAt as Date;
    member.updatedAt = doc.updatedAt as Date;
    member.deletedAt = doc.deletedAt;
    return member;
  }

  async insert(member: ProjectMember): Promise<ProjectMember> {
    const created = new this.projectMemberModel({
      project_id: member.projectId,
      user_id: member.userId,
      role_id: member.roleId,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<ProjectMember | null> {
    const doc = await this.projectMemberModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByProjectAndUser(
    projectId: string,
    userId: string,
  ): Promise<ProjectMember | null> {
    const doc = await this.projectMemberModel
      .findOne({
        project_id: projectId,
        user_id: userId,
        deletedAt: null,
      })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByProjectId(projectId: string): Promise<ProjectMember[]> {
    const docs = await this.projectMemberModel
      .find({
        project_id: projectId,
        deletedAt: null,
      })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByUser(userId: string): Promise<ProjectMember[]> {
    const docs = await this.projectMemberModel
      .find({
        user_id: userId,
        deletedAt: null,
      })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async updateRole(
    memberId: string,
    newRoleId: string,
  ): Promise<ProjectMember> {
    const updated = await this.projectMemberModel
      .findByIdAndUpdate(
        memberId,
        { role_id: newRoleId },
        { returnDocument: 'after' },
      )
      .exec();
    if (!updated) {
      throw new Error('project_member.error.NOT_FOUND');
    }
    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.projectMemberModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
    return result.modifiedCount === 1;
  }

  async deleteByProjectId(projectId: string): Promise<boolean> {
    const result = await this.projectMemberModel
      .updateMany(
        { project_id: projectId, deletedAt: null },
        { deletedAt: new Date() },
      )
      .exec();
    return result.modifiedCount > 0;
  }
}
