import { Injectable } from '@nestjs/common';

import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

@Injectable()
export class OtpSqlRepository implements IOtpRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insert(
    email: string,
    otp: string,
    type: string,
    resendCount = 1,
  ): Promise<void> {
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    await this.prisma.otp.deleteMany({
      where: { email: normalizedEmail, type },
    });
    const now = new Date();
    await this.prisma.otp.create({
      data: {
        email: normalizedEmail,
        otp,
        type,
        resendCount,
        lastSentAt: now,
      },
    });
  }

  async findByEmailAndType(
    email: string,
    type: string,
  ): Promise<{
    email: string;
    otp: string;
    type: string;
    createdAt?: Date;
    lastSentAt?: Date;
    resendCount?: number;
  } | null> {
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    const found = await this.prisma.otp.findFirst({
      where: { email: normalizedEmail, type },
      orderBy: { createdAt: 'desc' },
    });
    if (!found) {
      return null;
    }
    return {
      email: found.email,
      otp: found.otp,
      type: found.type,
      createdAt: found.createdAt,
      lastSentAt: found.lastSentAt ?? undefined,
      resendCount: found.resendCount ?? undefined,
    };
  }

  async verifyAndRemove(
    email: string,
    otp: string,
    type: string,
  ): Promise<'VALID' | 'INVALID_OTP' | 'EXPIRED_OTP'> {
    const record = await this.findByEmailAndType(email, type);
    if (!record) {
      return 'INVALID_OTP';
    }
    if (record.otp !== otp) {
      return 'INVALID_OTP';
    }
    const createdAt = record.createdAt;
    if (createdAt) {
      const diffInMinutes =
        (new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 60);
      if (diffInMinutes > 10) {
        return 'EXPIRED_OTP';
      }
    }
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    await this.prisma.otp.deleteMany({
      where: { email: normalizedEmail, type },
    });
    return 'VALID';
  }
}
