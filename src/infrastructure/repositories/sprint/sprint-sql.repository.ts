import { Injectable } from '@nestjs/common';

import { Sprint } from '@/domain/model/sprint';
import { ISprintRepository } from '@/domain/repositories/sprintRepository.interface';
import { SprintMapper } from '@/infrastructure/mappers/sprint.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class SprintSqlRepository implements ISprintRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findActiveSprintByBoardId(boardId: string): Promise<Sprint | null> {
    const item = await this.prisma.sprint.findFirst({
      where: { boardId, status: 'active' },
    });
    return item ? SprintMapper.toDomain(item) : null;
  }

  async startSprint(sprintId: string, startDate: Date): Promise<Sprint | null> {
    const updated = await this.prisma.sprint.update({
      where: { id: sprintId },
      data: { status: 'active', startDate },
    });
    return SprintMapper.toDomain(updated);
  }
}
