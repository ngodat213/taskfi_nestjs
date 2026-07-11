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

  async insert(email: string, otp: string, type: string): Promise<void> {
    await this.otpModel.deleteMany({ email, type });
    const newOtp = new this.otpModel({ email, otp, type });
    await newOtp.save();
  }

  async verifyAndRemove(
    email: string,
    otp: string,
    type: string,
  ): Promise<boolean> {
    const record = await this.otpModel.findOne({ email, otp, type });
    if (record) {
      await this.otpModel.deleteOne({ _id: record._id });
      return true;
    }
    return false;
  }
}
