import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Team } from '@/domain/model/team';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { TeamDocument, TeamEntity } from '@/infrastructure/schemas/team.schema';

@Injectable()
export class TeamRepository implements ITeamRepository {
  constructor(
    @InjectModel(TeamEntity.name)
    private readonly teamModel: Model<TeamDocument>,
  ) {}

  private toDomain(doc: TeamDocument): Team {
    const team = new Team();
    team.id = doc._id.toString();
    team.workspaceId = doc.workspace_id.toString();
    team.name = doc.name;
    team.description = doc.description;
    team.leadId = doc.lead_id?.toString();
    team.createdAt = doc.createdAt as Date;
    team.updatedAt = doc.updatedAt as Date;
    team.deletedAt = doc.deletedAt;
    return team;
  }

  async insert(team: Team): Promise<Team> {
    const created = new this.teamModel({
      workspace_id: team.workspaceId,
      name: team.name,
      description: team.description,
      lead_id: team.leadId,
    });
    const saved = await created.save();
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Team | null> {
    const doc = await this.teamModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByWorkspaceId(workspaceId: string): Promise<Team[]> {
    const docs = await this.teamModel
      .find({ workspace_id: workspaceId, deletedAt: null })
      .exec();
    return docs.map((d) => this.toDomain(d));
  }

  async update(team: Team): Promise<Team> {
    const updated = await this.teamModel
      .findByIdAndUpdate(
        team.id,
        {
          name: team.name,
          description: team.description,
          lead_id: team.leadId,
        },
        { returnDocument: 'after' },
      )
      .exec();
    if (!updated) {
      throw new Error('team.error.NOT_FOUND');
    }
    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.teamModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
    return result.modifiedCount === 1;
  }
}
