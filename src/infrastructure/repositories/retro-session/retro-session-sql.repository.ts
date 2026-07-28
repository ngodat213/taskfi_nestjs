import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { RetroSession } from '@/domain/model/retro-session';
import { IRetroSessionRepository } from '@/domain/repositories/retroSessionRepository.interface';
import { RetroMapper } from '@/infrastructure/mappers/retro.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class RetroSessionSqlRepositoryImpl implements IRetroSessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(session: RetroSession): Promise<RetroSession> {
    const created = await this.prisma.retroSession.create({
      data: {
        projectId: session.projectId,
        sprintId: session.sprintId,
        sprintName: session.sprintName,
        title: session.title,
        date: session.date,
        sentimentScore: session.sentimentScore ?? 5.0,
        totalPointsCompleted: session.totalPointsCompleted ?? 0,
        totalPointsPlanned: session.totalPointsPlanned ?? 0,
        status: session.status ?? 'IN_PROGRESS',
        createdById: session.createdById,
      },
    });
    return RetroMapper.sessionToDomain(created);
  }

  async findById(id: string): Promise<RetroSession | null> {
    const item = await this.prisma.retroSession.findUnique({ where: { id } });
    return item ? RetroMapper.sessionToDomain(item) : null;
  }

  async findByProjectId(
    projectId: string,
    sprintId?: string,
  ): Promise<RetroSession[]> {
    const where: Prisma.RetroSessionWhereInput = { projectId };
    if (sprintId !== undefined && sprintId !== null && sprintId.trim() !== '') {
      where.sprintId = sprintId;
    }

    const list = await this.prisma.retroSession.findMany({
      where,
      orderBy: { date: 'desc' },
    });
    return list.map((rs) => RetroMapper.sessionToDomain(rs));
  }

  async update(
    id: string,
    data: Partial<RetroSession>,
  ): Promise<RetroSession | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated = await this.prisma.retroSession.update({
      where: { id },
      data: {
        title: data.title,
        sentimentScore: data.sentimentScore,
        totalPointsCompleted: data.totalPointsCompleted,
        totalPointsPlanned: data.totalPointsPlanned,
        status: data.status,
      },
    });
    return RetroMapper.sessionToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.retroSession.delete({ where: { id } });
  }
}
