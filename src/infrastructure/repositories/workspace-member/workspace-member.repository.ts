import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  WorkspaceMember,
  WorkspaceMemberStatus,
} from '@/domain/model/workspaceMember';
import {
  IWorkspaceMemberRepository,
  MemberStatsDto,
} from '@/domain/repositories/workspaceMemberRepository.interface';
import {
  WorkspaceMemberDocument,
  WorkspaceMemberEntity,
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
    member.username = doc.username;
    member.phone = doc.phone;
    member.location = doc.location;
    member.jobTitle = doc.jobTitle;
    member.departmentId = doc.department_id?.toString();
    member.employmentTypeId = doc.employment_type_id?.toString();
    member.skills = doc.skills;
    member.personalNote = doc.personalNote;
    member.status = doc.status as WorkspaceMemberStatus;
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
      username: member.username,
      phone: member.phone,
      location: member.location,
      jobTitle: member.jobTitle,
      department_id: member.departmentId,
      employment_type_id: member.employmentTypeId,
      skills: member.skills,
      personalNote: member.personalNote,
      status: member.status ?? 'pending',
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
    roleId?: string,
    departmentId?: string,
    employmentTypeId?: string,
  ): Promise<{ data: WorkspaceMember[]; total: number }> {
    const query: Record<string, unknown> = {
      workspace_id: workspaceId,
      deletedAt: null,
    };

    if (roleId !== undefined && roleId !== '') {
      query.role_id = roleId;
    }
    if (departmentId !== undefined && departmentId !== '') {
      query.department_id = departmentId;
    }
    if (employmentTypeId !== undefined && employmentTypeId !== '') {
      query.employment_type_id = employmentTypeId;
    }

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

  async update(
    workspaceId: string,
    userId: string,
    data: Partial<WorkspaceMember>,
  ): Promise<WorkspaceMember | null> {
    const updateData: Record<string, unknown> = { ...data };
    // Map domain keys to schema keys
    if (data.roleId !== undefined) {
      updateData.role_id = data.roleId;
    }
    if (data.departmentId !== undefined) {
      updateData.department_id = data.departmentId;
    }
    if (data.employmentTypeId !== undefined) {
      updateData.employment_type_id = data.employmentTypeId;
    }

    delete updateData.roleId;
    delete updateData.departmentId;
    delete updateData.employmentTypeId;
    delete updateData.workspaceId;
    delete updateData.userId;
    delete updateData.id;

    const updated = await this.memberModel
      .findOneAndUpdate(
        { workspace_id: workspaceId, user_id: userId, deletedAt: null },
        { $set: updateData },
        { returnDocument: 'after' },
      )
      .exec();

    return updated ? this.toDomain(updated) : null;
  }

  async getMemberStats(workspaceId: string): Promise<MemberStatsDto> {
    const pipeline = [
      {
        $match: {
          workspace_id: new Types.ObjectId(workspaceId),
          deletedAt: null,
        },
      },
      {
        $facet: {
          byRole: [
            { $group: { _id: '$role_id', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'roles',
                localField: '_id',
                foreignField: '_id',
                as: 'role',
              },
            },
            { $unwind: { path: '$role', preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: 0,
                id: { $toString: '$_id' },
                name: { $ifNull: ['$role.name', 'Unassigned'] },
                count: 1,
              },
            },
          ],
          byDepartment: [
            { $group: { _id: '$department_id', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'departments',
                localField: '_id',
                foreignField: '_id',
                as: 'department',
              },
            },
            {
              $unwind: {
                path: '$department',
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 0,
                id: { $toString: '$_id' },
                name: { $ifNull: ['$department.name', 'Unassigned'] },
                count: 1,
              },
            },
          ],
          byEmploymentType: [
            { $group: { _id: '$employment_type_id', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'employment_types',
                localField: '_id',
                foreignField: '_id',
                as: 'employmentType',
              },
            },
            {
              $unwind: {
                path: '$employmentType',
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 0,
                id: { $toString: '$_id' },
                name: { $ifNull: ['$employmentType.name', 'Unassigned'] },
                count: 1,
              },
            },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ];

    const result = await this.memberModel.aggregate(pipeline).exec();
    const stats = result[0] as {
      byRole: { id: string; name: string; count: number }[];
      byDepartment: { id: string | null; name: string; count: number }[];
      byEmploymentType: { id: string | null; name: string; count: number }[];
      total: { count: number }[];
    };

    return {
      byRole: stats.byRole ?? [],
      byDepartment: stats.byDepartment ?? [],
      byEmploymentType: stats.byEmploymentType ?? [],
      total: stats.total?.[0]?.count ?? 0,
    };
  }
}
