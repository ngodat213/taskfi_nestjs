import { HydratedDocument, Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { RetroItem } from '@/domain/model/retro-item';
import { IRetroItemRepository } from '@/domain/repositories/retroItemRepository.interface';
import { RetroItemEntity } from '@/infrastructure/schemas/retro-item.schema';

@Injectable()
export class RetroItemRepositoryImpl implements IRetroItemRepository {
  constructor(
    @InjectModel(RetroItemEntity.name)
    private readonly retroItemModel: Model<RetroItemEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<RetroItemEntity>): RetroItem {
    const item = new RetroItem();
    item.id = entity._id.toString();
    item.sessionId = entity.session_id ? entity.session_id.toString() : '';
    item.category = entity.category as
      'WENT_WELL' | 'TO_IMPROVE' | 'ACTION_ITEM';
    item.title = entity.title;
    item.description = entity.description;
    item.tags = entity.tags ?? [];
    item.votesCount = entity.votes_count ?? 0;
    item.completed = entity.completed ?? false;
    item.assigneeId = entity.assignee_id
      ? entity.assignee_id.toString()
      : undefined;
    item.dueDate = entity.due_date;
    item.createdById = entity.created_by_id
      ? entity.created_by_id.toString()
      : '';
    item.createdAt = entity.get('createdAt') as Date;
    item.updatedAt = entity.get('updatedAt') as Date;
    return item;
  }

  async create(item: RetroItem): Promise<RetroItem> {
    const created = new this.retroItemModel({
      session_id: new Types.ObjectId(item.sessionId),
      category: item.category,
      title: item.title,
      description: item.description,
      tags: item.tags ?? [],
      votes_count: item.votesCount ?? 0,
      completed: item.completed ?? false,
      assignee_id:
        item.assigneeId && item.assigneeId !== ''
          ? new Types.ObjectId(item.assigneeId)
          : undefined,
      due_date: item.dueDate,
      created_by_id: new Types.ObjectId(item.createdById),
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<RetroItem | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const entity = await this.retroItemModel.findById(id).exec();
    return entity ? this.toDomain(entity) : null;
  }

  async findBySessionId(
    sessionId: string,
    _userId?: string,
  ): Promise<RetroItem[]> {
    if (!Types.ObjectId.isValid(sessionId)) {
      return [];
    }
    const entities = await this.retroItemModel
      .find({ session_id: new Types.ObjectId(sessionId) })
      .sort({ createdAt: 1 })
      .exec();
    return entities.map((e) => this.toDomain(e));
  }

  async update(
    id: string,
    data: Partial<RetroItem>,
  ): Promise<RetroItem | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updatePayload: Record<string, unknown> = {};

    if (data.title !== undefined) {
      updatePayload.title = data.title;
    }
    if (data.description !== undefined) {
      updatePayload.description = data.description;
    }
    if (data.tags !== undefined) {
      updatePayload.tags = data.tags;
    }
    if (data.completed !== undefined) {
      updatePayload.completed = data.completed;
    }
    if (data.dueDate !== undefined) {
      updatePayload.due_date = data.dueDate;
    }
    if (data.assigneeId !== undefined) {
      updatePayload.assignee_id =
        data.assigneeId && data.assigneeId !== ''
          ? new Types.ObjectId(data.assigneeId)
          : null;
    }

    const updated = await this.retroItemModel
      .findByIdAndUpdate(id, { $set: updatePayload }, { new: true })
      .exec();
    return updated ? this.toDomain(updated) : null;
  }

  async incrementVotes(id: string, count: number): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      return;
    }
    await this.retroItemModel
      .findByIdAndUpdate(id, { $inc: { votes_count: count } })
      .exec();
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      return;
    }
    await this.retroItemModel.findByIdAndDelete(id).exec();
  }
}
