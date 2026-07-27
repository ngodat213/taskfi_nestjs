import { Model } from 'mongoose';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User } from '@/domain/model/user';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { UserDocument, UserEntity } from '@/infrastructure/schemas/user.schema';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectModel(UserEntity.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  private toDomain(userDoc: UserDocument): User {
    const user = new User();
    user.id = userDoc._id.toString();
    user.email = userDoc.email;
    user.password_hash = userDoc.password_hash;
    user.full_name = userDoc.full_name;
    user.avatarPublicId = userDoc.avatar_public_id;
    user.status = userDoc.status;
    user.is_email_verified = userDoc.is_email_verified;
    user.team_id = userDoc.team_id?.toString();
    user.global_role = userDoc.global_role;
    user.fcm_tokens = userDoc.fcm_tokens;
    user.last_login_at = userDoc.last_login_at;
    user.createdAt = (userDoc as unknown as { createdAt?: Date }).createdAt;
    user.updatedAt = (userDoc as unknown as { updatedAt?: Date }).updatedAt;
    user.deletedAt = userDoc.deletedAt;
    return user;
  }

  async insert(user: User): Promise<User> {
    const createdUser = new this.userModel({
      email: user.email,
      avatar_public_id: user.avatarPublicId,
      password_hash: user.password_hash,
      full_name: user.full_name,
    });
    const savedUser = await createdUser.save();
    return this.toDomain(savedUser);
  }

  async findAll(): Promise<User[]> {
    const users = await this.userModel.find({ deletedAt: null }).exec();
    return users.map((u) => this.toDomain(u));
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.userModel
      .findOne({ _id: id, deletedAt: null })
      .exec();
    return user ? this.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel
      .findOne({ email, deletedAt: null })
      .exec();
    return user ? this.toDomain(user) : null;
  }

  async findByIds(ids: string[]): Promise<User[]> {
    const docs = await this.userModel
      .find({ _id: { $in: ids }, deletedAt: null })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    const updatePayload: Record<string, unknown> = { ...userData };
    if (userData.avatarPublicId !== undefined) {
      updatePayload.avatar_public_id = userData.avatarPublicId;
      delete updatePayload.avatarPublicId;
    }

    const updated = await this.userModel
      .findByIdAndUpdate(
        id,
        { $set: updatePayload },
        { returnDocument: 'after' },
      )
      .exec();
    return updated ? this.toDomain(updated) : null;
  }

  async removeTeamFromUsers(teamId: string): Promise<void> {
    await this.userModel
      .updateMany({ team_id: teamId }, { $unset: { team_id: '' } })
      .exec();
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.userModel
      .updateOne({ _id: id }, { deletedAt: new Date() })
      .exec();
    return result.modifiedCount === 1;
  }
}
