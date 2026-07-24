import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { GroupMember } from '@/domain/model/group-member';
import { IGroupMemberRepository } from '@/domain/repositories/groupMemberRepository.interface';
import {
  GroupMemberDocument,
  GroupMemberEntity,
} from '@/infrastructure/schemas/group-member.schema';

@Injectable()
export class GroupMemberRepository implements IGroupMemberRepository {
  constructor(
    @InjectModel(GroupMemberEntity.name)
    private readonly memberModel: Model<GroupMemberDocument>,
  ) {}

  private toDomain(doc: GroupMemberDocument): GroupMember {
    const member = new GroupMember();
    member.id = doc._id.toString();
    member.groupId = doc.group_id.toString();
    member.userId = doc.user_id.toString();
    member.roleId = doc.role_id.toString();
    member.createdAt = doc.createdAt;
    member.updatedAt = doc.updatedAt;
    member.deletedAt = doc.deletedAt;
    return member;
  }

  async insert(member: GroupMember): Promise<GroupMember> {
    const created = new this.memberModel({
      group_id: new Types.ObjectId(member.groupId),
      user_id: new Types.ObjectId(member.userId),
      role_id: new Types.ObjectId(member.roleId),
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findByGroup(groupId: string): Promise<GroupMember[]> {
    const docs = await this.memberModel
      .find({ group_id: new Types.ObjectId(groupId), deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByUser(userId: string): Promise<GroupMember[]> {
    const docs = await this.memberModel
      .find({ user_id: new Types.ObjectId(userId), deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByGroupAndUser(
    groupId: string,
    userId: string,
  ): Promise<GroupMember | null> {
    const doc = await this.memberModel
      .findOne({
        group_id: new Types.ObjectId(groupId),
        user_id: new Types.ObjectId(userId),
        deletedAt: null,
      })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async deleteByGroupAndUser(groupId: string, userId: string): Promise<void> {
    await this.memberModel
      .findOneAndUpdate(
        {
          group_id: new Types.ObjectId(groupId),
          user_id: new Types.ObjectId(userId),
          deletedAt: null,
        },
        { deletedAt: new Date() },
      )
      .exec();
  }
}
