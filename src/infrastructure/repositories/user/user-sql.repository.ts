import { Prisma } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { UserMapper } from '@/infrastructure/mappers/user.mapper';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class UserSqlRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(user: User): Promise<User> {
    const created = await this.prisma.user.create({
      data: {
        email: user.email,
        username: user.username,
        passwordHash: user.password_hash,
        fullName: user.full_name,
        displayName: user.display_name,
        avatarPublicId: user.avatarPublicId,
        jobTitle: user.job_title,
        department: user.department,
        status: user.status ?? 'active',
        isEmailVerified: user.is_email_verified ?? false,
        globalRole: user.global_role ?? 'user',
        fcmTokens: user.fcm_tokens
          ? (JSON.parse(
              JSON.stringify(user.fcm_tokens),
            ) as Prisma.InputJsonValue)
          : undefined,
      },
    });
    return UserMapper.toDomain(created);
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
    });
    return users.map((u) => UserMapper.toDomain(u));
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    return user ? UserMapper.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
    return user ? UserMapper.toDomain(user) : null;
  }

  async findByIds(ids: string[]): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: { id: { in: ids }, deletedAt: null },
    });
    return users.map((u) => UserMapper.toDomain(u));
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return null;
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        email: userData.email,
        username: userData.username,
        passwordHash: userData.password_hash,
        fullName: userData.full_name,
        displayName: userData.display_name,
        avatarPublicId: userData.avatarPublicId,
        jobTitle: userData.job_title,
        department: userData.department,
        timezone: userData.timezone,
        locale: userData.locale,
        status: userData.status,
        isEmailVerified: userData.is_email_verified,
        globalRole: userData.global_role,
        lastLoginAt: userData.last_login_at,
        fcmTokens: userData.fcm_tokens
          ? (JSON.parse(
              JSON.stringify(userData.fcm_tokens),
            ) as Prisma.InputJsonValue)
          : undefined,
      },
    });
    return UserMapper.toDomain(updated);
  }

  async removeTeamFromUsers(_teamId: string): Promise<void> {
    // No-op or update team relationship
  }

  async deleteById(id: string): Promise<boolean> {
    const updated = await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return Boolean(updated);
  }
}
