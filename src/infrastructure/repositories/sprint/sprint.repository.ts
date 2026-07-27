import { Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Sprint, SprintState } from '@/domain/model/sprint';
import { ISprintRepository } from '@/domain/repositories/sprintRepository.interface';
import {
  SprintDocument,
  SprintEntity,
} from '@/infrastructure/schemas/sprint.schema';

@Injectable()
export class SprintRepository implements ISprintRepository {
  constructor(
    @InjectModel(SprintEntity.name)
    private readonly sprintModel: Model<SprintDocument>,
  ) {}

  private mapToDomain(doc: SprintDocument): Sprint {
    const sprint = new Sprint();
    sprint.id = doc._id.toString();
    sprint.boardId = doc.board_id.toString();
    sprint.name = doc.name;
    sprint.goal = doc.goal;
    sprint.startDate = doc.start_date;
    sprint.endDate = doc.end_date;
    sprint.state = doc.state as SprintState;
    sprint.createdAt = doc.createdAt;
    sprint.updatedAt = doc.updatedAt;
    return sprint;
  }

  async findActiveSprintByBoardId(boardId: string): Promise<Sprint | null> {
    const doc = await this.sprintModel
      .findOne({ board_id: new Types.ObjectId(boardId), state: 'active' })
      .exec();
    return doc ? this.mapToDomain(doc) : null;
  }

  async startSprint(sprintId: string, startDate: Date): Promise<Sprint | null> {
    const doc = await this.sprintModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(sprintId), state: 'future' },
        { $set: { state: 'active', start_date: startDate } },
        { returnDocument: 'after' },
      )
      .exec();
    return doc ? this.mapToDomain(doc) : null;
  }
}
