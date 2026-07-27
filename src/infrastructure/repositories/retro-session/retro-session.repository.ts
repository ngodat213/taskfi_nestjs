import { HydratedDocument, Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { RetroSession } from '@/domain/model/retro-session';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';
import { RetroSessionEntity } from '@/infrastructure/schemas/retro-session.schema';

@Injectable()
export class RetroSessionRepositoryImpl implements IRetroSessionRepository {
  constructor(
    @InjectModel(RetroSessionEntity.name)
    private readonly retroSessionModel: Model<RetroSessionEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<RetroSessionEntity>): RetroSession {
    const session = new RetroSession();
    session.id = entity._id.toString();
    session.projectId = entity.project_id ? entity.project_id.toString() : '';
    session.sprintId = entity.sprint_id
      ? entity.sprint_id.toString()
      : undefined;
    session.sprintName = entity.sprint_name;
    session.title = entity.title || entity.sprint_name;
    session.date = entity.date;
    session.sentimentScore = entity.sentiment_score;
    session.totalPointsCompleted = entity.total_points_completed;
    session.totalPointsPlanned = entity.total_points_planned;
    session.status = entity.status as 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED';
    session.createdById = entity.created_by_id
      ? entity.created_by_id.toString()
      : '';
    session.createdAt = entity.get('createdAt') as Date;
    session.updatedAt = entity.get('updatedAt') as Date;
    return session;
  }

  async create(session: RetroSession): Promise<RetroSession> {
    const created = new this.retroSessionModel({
      project_id: new Types.ObjectId(session.projectId),
      sprint_id:
        session.sprintId && Types.ObjectId.isValid(session.sprintId)
          ? new Types.ObjectId(session.sprintId)
          : undefined,
      sprint_name: session.sprintName,
      title: session.title || session.sprintName,
      date: session.date ?? new Date(),
      sentiment_score: session.sentimentScore ?? 5.0,
      total_points_completed: session.totalPointsCompleted ?? 0,
      total_points_planned: session.totalPointsPlanned ?? 0,
      status: session.status ?? 'IN_PROGRESS',
      created_by_id: new Types.ObjectId(session.createdById),
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<RetroSession | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const entity = await this.retroSessionModel.findById(id).exec();
    return entity ? this.toDomain(entity) : null;
  }

  async findByProjectId(
    projectId: string,
    sprintId?: string,
  ): Promise<RetroSession[]> {
    const filter: Record<string, unknown> = {
      project_id: new Types.ObjectId(projectId),
    };
    if (sprintId && sprintId !== '') {
      filter.sprint_id = new Types.ObjectId(sprintId);
    }
    const entities = await this.retroSessionModel
      .find(filter)
      .sort({ createdAt: -1 })
      .exec();
    return entities.map((e) => this.toDomain(e));
  }

  async update(
    id: string,
    data: Partial<RetroSession>,
  ): Promise<RetroSession | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updatePayload: Record<string, unknown> = {};

    if (data.status !== undefined) {
      updatePayload.status = data.status;
    }
    if (data.sentimentScore !== undefined) {
      updatePayload.sentiment_score = data.sentimentScore;
    }
    if (data.totalPointsCompleted !== undefined) {
      updatePayload.total_points_completed = data.totalPointsCompleted;
    }
    if (data.totalPointsPlanned !== undefined) {
      updatePayload.total_points_planned = data.totalPointsPlanned;
    }
    if (data.sprintName !== undefined) {
      updatePayload.sprint_name = data.sprintName;
    }
    if (data.title !== undefined) {
      updatePayload.title = data.title;
    }

    const updated = await this.retroSessionModel
      .findByIdAndUpdate(id, { $set: updatePayload }, { new: true })
      .exec();
    return updated ? this.toDomain(updated) : null;
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      return;
    }
    await this.retroSessionModel.findByIdAndDelete(id).exec();
  }
}
