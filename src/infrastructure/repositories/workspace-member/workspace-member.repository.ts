import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import {
  WorkspaceMemberEntity,
  WorkspaceMemberDocument,
} from '@/infrastructure/schemas/workspace-member.schema';

@Injectable()
export class WorkspaceMemberRepository implements IWorkspaceMemberRepository {
  constructor(
    @InjectModel(WorkspaceMemberEntity.name)
    private readonly memberModel: Model<WorkspaceMemberDocument>,
  ) {}

  private toDomain(doc: WorkspaceMemberDocument): WorkspaceMember {
    const member = new WorkspaceMember();
    member.id = doc._id.toString();
    member.workspaceId = doc.workspace_id.toString();
    member.userId = doc.user_id.toString();
    member.roleId = doc.role_id.toString();
    member.createdAt = doc.createdAt as Date;
    member.updatedAt = doc.updatedAt as Date;
    member.deletedAt = doc.deletedAt;
    return member;
  }

  async insert(member: WorkspaceMember): Promise<WorkspaceMember> {
    const created = new this.memberModel({
      workspace_id: member.workspaceId,
      user_id: member.userId,
      role_id: member.roleId,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceMember | null> {
    const doc = await this.memberModel
      .findOne({ workspace_id: workspaceId, user_id: userId, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByUser(userId: string): Promise<WorkspaceMember[]> {
    const docs = await this.memberModel
      .find({ user_id: userId, deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByRole(roleId: string): Promise<WorkspaceMember[]> {
    const docs = await this.memberModel
      .find({ role_id: roleId, deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByWorkspaceId(workspaceId: string): Promise<WorkspaceMember[]> {
    const docs = await this.memberModel
      .find({ workspace_id: workspaceId, deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findWithPagination(
    workspaceId: string,
    page: number,
    limit: number,
    _search?: string,
  ): Promise<{ data: WorkspaceMember[]; total: number }> {
    // Note: search would ideally join with user collection, but we'll leave it basic
    // as we fetch users in the usecase. If we need to search by email/username here,
    // we'd need an aggregate query. For simplicity, we just paginate members.
    const query: Record<string, unknown> = {
      workspace_id: workspaceId,
      deletedAt: null,
    };

    const skip = (page - 1) * limit;

    const [members, total] = await Promise.all([
      this.memberModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.memberModel.countDocuments(query).exec(),
    ]);

    return {
      data: members.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async deleteByWorkspaceAndUser(
    workspaceId: string,
    userId: string,
  ): Promise<boolean> {
    const result = await this.memberModel
      .updateOne(
        { workspace_id: workspaceId, user_id: userId },
        { deletedAt: new Date() },
      )
      .exec();
    return result.modifiedCount === 1;
  }
}
