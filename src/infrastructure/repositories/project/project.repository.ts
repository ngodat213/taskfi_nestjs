import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Project } from '@/domain/model/project';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import {
  ProjectDocument,
  ProjectEntity,
} from '@/infrastructure/schemas/project.schema';

@Injectable()
export class ProjectRepository implements IProjectRepository {
  constructor(
    @InjectModel(ProjectEntity.name)
    private readonly projectModel: Model<ProjectEntity>,
  ) {}

  private toDomain(entity: ProjectDocument): Project {
    const project = new Project();
    project.id = entity._id.toString();
    project.workspaceId = entity.workspace_id.toString();
    project.groupId = entity.group_id.toString();
    project.key = entity.key;
    project.name = entity.name;
    project.projectType = entity.project_type;
    project.description = entity.description;
    project.logoPublicId = entity.logo_public_id;
    project.leadId = entity.lead_id?.toString();
    project.teamIds = entity.team_ids?.map((id) => id.toString());
    project.issueCount = entity.issue_count;
    const doc = entity as ProjectDocument & {
      createdAt?: Date;
      updatedAt?: Date;
      deletedAt?: Date;
    };
    project.createdAt = doc.createdAt;
    project.updatedAt = doc.updatedAt;
    project.deletedAt = doc.deletedAt;
    return project;
  }

  async insert(project: Project): Promise<Project> {
    const createdProject = new this.projectModel({
      workspace_id: new Types.ObjectId(project.workspaceId),
      group_id: new Types.ObjectId(project.groupId),
      key: project.key,
      name: project.name,
      project_type: project.projectType,
      description: project.description,
      logo_public_id: project.logoPublicId,
      lead_id:
        project.leadId !== undefined &&
        project.leadId !== null &&
        project.leadId !== ''
          ? new Types.ObjectId(project.leadId)
          : undefined,
      team_ids: project.teamIds?.map((id) => new Types.ObjectId(id)),
      issue_count: project.issueCount ?? 0,
    });
    const saved = await createdProject.save();
    return this.toDomain(saved);
  }

  async findByWorkspaceId(workspaceId: string): Promise<Project[]> {
    const projects = await this.projectModel
      .find({ workspace_id: new Types.ObjectId(workspaceId), deletedAt: null })
      .exec();
    return projects.map((p) => this.toDomain(p));
  }

  async findByGroupId(groupId: string): Promise<Project[]> {
    const projects = await this.projectModel
      .find({ group_id: new Types.ObjectId(groupId), deletedAt: null })
      .exec();
    return projects.map((p) => this.toDomain(p));
  }

  async findWithPagination(
    groupId: string,
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Project[]; total: number }> {
    interface ProjectQuery {
      group_id: Types.ObjectId;
      deletedAt: null;
      $or?: Array<{ [key: string]: { $regex: string; $options: string } }>;
    }

    const query: ProjectQuery = {
      group_id: new Types.ObjectId(groupId),
      deletedAt: null,
    };

    if (search !== undefined && search !== null && search !== '') {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { key: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      this.projectModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.projectModel.countDocuments(query).exec(),
    ]);

    return {
      data: projects.map((p) => this.toDomain(p)),
      total,
    };
  }

  async findById(id: string): Promise<Project | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const project = await this.projectModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return project ? this.toDomain(project) : null;
  }

  async findByKey(workspaceId: string, key: string): Promise<Project | null> {
    const project = await this.projectModel
      .findOne({
        workspace_id: new Types.ObjectId(workspaceId),
        key: key,
        deletedAt: null,
      })
      .exec();
    return project ? this.toDomain(project) : null;
  }

  async update(project: Project): Promise<Project> {
    const updateData: import('mongoose').UpdateQuery<ProjectEntity> = {
      name: project.name,
      project_type: project.projectType,
    };
    if (project.description !== undefined) {
      updateData.description = project.description;
    }
    if (project.logoPublicId !== undefined) {
      updateData.logo_public_id = project.logoPublicId;
    }

    if (
      project.leadId !== undefined &&
      project.leadId !== null &&
      project.leadId !== ''
    ) {
      updateData.lead_id = new Types.ObjectId(project.leadId);
    }
    if (project.teamIds) {
      updateData.team_ids = project.teamIds.map((id) => new Types.ObjectId(id));
    }

    const updated = await this.projectModel
      .findByIdAndUpdate(project.id, updateData, { returnDocument: 'after' })
      .exec();
    if (!updated) {
      throw new Error('project.error.NOT_FOUND');
    }
    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const result = await this.projectModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
    return result.modifiedCount > 0;
  }

  async incrementIssueCount(projectId: string): Promise<number> {
    if (!Types.ObjectId.isValid(projectId)) {
      throw new Error('project.error.INVALID_ID');
    }
    const updated = await this.projectModel
      .findByIdAndUpdate(
        projectId,
        { $inc: { issue_count: 1 } },
        { returnDocument: 'after' },
      )
      .exec();
    if (!updated) {
      throw new Error('project.error.NOT_FOUND');
    }
    return updated.issue_count;
  }
}
