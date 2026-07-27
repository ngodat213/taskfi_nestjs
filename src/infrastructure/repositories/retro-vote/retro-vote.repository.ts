import { HydratedDocument, Model, Types } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { RetroVote } from '@/domain/model/retro-vote';
import { IRetroVoteRepository } from '@/domain/repositories/retroVoteRepository.interface';
import { RetroVoteEntity } from '@/infrastructure/schemas/retro-vote.schema';

@Injectable()
export class RetroVoteRepositoryImpl implements IRetroVoteRepository {
  constructor(
    @InjectModel(RetroVoteEntity.name)
    private readonly retroVoteModel: Model<RetroVoteEntity>,
  ) {}

  private toDomain(entity: HydratedDocument<RetroVoteEntity>): RetroVote {
    const vote = new RetroVote();
    vote.id = entity._id.toString();
    vote.itemId = entity.item_id ? entity.item_id.toString() : '';
    vote.userId = entity.user_id ? entity.user_id.toString() : '';
    vote.createdAt = entity.get('createdAt') as Date;
    return vote;
  }

  async findByItemAndUser(
    itemId: string,
    userId: string,
  ): Promise<RetroVote | null> {
    if (!Types.ObjectId.isValid(itemId) || !Types.ObjectId.isValid(userId)) {
      return null;
    }
    const entity = await this.retroVoteModel
      .findOne({
        item_id: new Types.ObjectId(itemId),
        user_id: new Types.ObjectId(userId),
      })
      .exec();
    return entity ? this.toDomain(entity) : null;
  }

  async create(vote: RetroVote): Promise<RetroVote> {
    const created = new this.retroVoteModel({
      item_id: new Types.ObjectId(vote.itemId),
      user_id: new Types.ObjectId(vote.userId),
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async delete(itemId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(itemId) || !Types.ObjectId.isValid(userId)) {
      return;
    }
    await this.retroVoteModel
      .deleteOne({
        item_id: new Types.ObjectId(itemId),
        user_id: new Types.ObjectId(userId),
      })
      .exec();
  }

  async findUserVotedItemIds(
    itemIds: string[],
    userId: string,
  ): Promise<string[]> {
    if (!Types.ObjectId.isValid(userId) || itemIds.length === 0) {
      return [];
    }
    const validObjectIds = itemIds
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const votes = await this.retroVoteModel
      .find({
        item_id: { $in: validObjectIds },
        user_id: new Types.ObjectId(userId),
      })
      .select('item_id')
      .exec();

    return votes.map((v) => v.item_id.toString());
  }
}
