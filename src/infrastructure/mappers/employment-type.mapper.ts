import { Prisma } from '@prisma/client';

import { EmploymentType } from '@/domain/model/employmentType';

export class EmploymentTypeMapper {
  static toDomain(
    raw: Prisma.EmploymentTypeGetPayload<Record<string, never>>,
  ): EmploymentType {
    const et = new EmploymentType();
    et.id = raw.id;
    et.workspaceId = raw.workspaceId;
    et.name = raw.name;
    et.description = raw.description ?? undefined;
    et.createdAt = raw.createdAt;
    et.updatedAt = raw.updatedAt;
    et.deletedAt = raw.deletedAt ?? undefined;
    return et;
  }

  static toPrismaUpdateInput(
    employmentType: Partial<EmploymentType>,
  ): Prisma.EmploymentTypeUpdateInput {
    const data: Prisma.EmploymentTypeUpdateInput = {};
    if (employmentType.name !== undefined) {
      data.name = employmentType.name;
    }
    if (employmentType.description !== undefined) {
      data.description = employmentType.description;
    }
    return data;
  }
}
