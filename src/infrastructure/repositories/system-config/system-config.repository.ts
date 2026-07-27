import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { SystemConfig } from '@/domain/model/system-config';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { SystemConfigEntity } from '@/infrastructure/schemas/system-config.schema';

@Injectable()
export class SystemConfigRepositoryImpl implements ISystemConfigRepository {
  constructor(
    @InjectModel(SystemConfigEntity.name)
    private readonly configModel: Model<SystemConfigEntity>,
  ) {}

  private mapToDomain(
    entity: SystemConfigEntity & {
      _id: unknown;
      createdAt?: Date;
      updatedAt?: Date;
    },
  ): SystemConfig {
    return {
      key: entity.key,
      value: entity.value,
      description: entity.description,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  async findByKey(key: string): Promise<SystemConfig | null> {
    const config = await this.configModel.findOne({ key }).exec();
    if (!config) {
      return null;
    }
    return this.mapToDomain(config);
  }

  async createOrUpdate(
    key: string,
    value: Record<string, unknown>,
    description?: string,
  ): Promise<SystemConfig> {
    const updateData: Partial<SystemConfigEntity> = { value };
    if (description !== undefined) {
      updateData.description = description;
    }

    const updated = await this.configModel
      .findOneAndUpdate(
        { key },
        { $set: updateData },
        { returnDocument: 'after', upsert: true },
      )
      .exec();

    return this.mapToDomain(updated);
  }
}
