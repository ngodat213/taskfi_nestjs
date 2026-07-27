import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { IOtpRepository } from '@/domain/repositories/otpRepository.interface';
import { OtpDocument, OtpEntity } from '@/infrastructure/schemas/otp.schema';

@Injectable()
export class OtpRepository implements IOtpRepository {
  constructor(
    @InjectModel(OtpEntity.name) private otpModel: Model<OtpDocument>,
  ) {}

  async insert(
    email: string,
    otp: string,
    type: string,
    resendCount = 1,
  ): Promise<void> {
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    await this.otpModel.deleteMany({ email: normalizedEmail, type });
    const now = new Date();
    const newOtp = new this.otpModel({
      email: normalizedEmail,
      otp,
      type,
      resendCount,
      lastSentAt: now,
      createdAt: now,
    });
    await newOtp.save();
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
    const record = await this.otpModel
      .findOne({ email: normalizedEmail, type })
      .exec();
    if (!record) {
      return null;
    }
    return {
      email: record.email,
      otp: record.otp,
      type: record.type,
      createdAt: record.createdAt,
      lastSentAt: record.lastSentAt,
      resendCount: record.resendCount,
    };
  }

  async verifyAndRemove(
    email: string,
    otp: string,
    type: string,
  ): Promise<'VALID' | 'INVALID_OTP' | 'EXPIRED_OTP'> {
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    const record = await this.otpModel
      .findOne({ email: normalizedEmail, type })
      .exec();

    if (!record) {
      return 'INVALID_OTP';
    }

    if (record.otp !== otp) {
      return 'INVALID_OTP';
    }

    const now = Date.now();
    const createdAtTime = record.createdAt ? record.createdAt.getTime() : now;
    // 5 minutes (300,000 ms) TTL
    if (now - createdAtTime > 300000) {
      await this.otpModel.deleteOne({ _id: record._id }).exec();
      return 'EXPIRED_OTP';
    }

    // Atomic delete to ensure parallel requests (RC-01) cannot double verify
    const deleted = await this.otpModel
      .findOneAndDelete({
        _id: record._id,
        otp,
      })
      .exec();

    if (!deleted) {
      return 'INVALID_OTP';
    }

    return 'VALID';
  }
}
