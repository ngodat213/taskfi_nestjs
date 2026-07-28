import { Injectable } from '@nestjs/common';

import { Team } from '@/domain/model/team';
import { ITeamRepository } from '@/domain/repositories/teamRepository.interface';
import { TeamMapper } from '@/infrastructure/mappers/team.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class TeamSqlRepository implements ITeamRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(team: Team): Promise<Team> {
    const created = await this.prisma.team.create({
      data: {
        workspaceId: team.workspaceId,
        name: team.name,
        description: team.description,
        leaderId: team.leadId,
      },
    });
    return TeamMapper.toDomain(created);
  }

  async findById(id: string): Promise<Team | null> {
    const team = await this.prisma.team.findFirst({
      where: { id, deletedAt: null },
    });
    return team ? TeamMapper.toDomain(team) : null;
  }

  async findByWorkspaceId(workspaceId: string): Promise<Team[]> {
    const list = await this.prisma.team.findMany({
      where: { workspaceId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((t) => TeamMapper.toDomain(t));
  }

  async update(team: Team): Promise<Team> {
    const updated = await this.prisma.team.update({
      where: { id: team.id },
      data: {
        name: team.name,
        description: team.description,
        leaderId: team.leadId,
      },
    });
    return TeamMapper.toDomain(updated);
  }

  async deleteById(id: string): Promise<boolean> {
    const updated = await this.prisma.team.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return Boolean(updated);
  }
}
