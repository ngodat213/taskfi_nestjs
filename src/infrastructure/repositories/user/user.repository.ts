import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IUserRepository } from '@/domain/repositories/userRepository.interface';
import { User } from '@/domain/model/user';
import { UserEntity, UserDocument } from '@/infrastructure/schemas/user.schema';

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
    user.avatar_url = userDoc.avatar_url;
    user.status = userDoc.status;
    user.is_email_verified = userDoc.is_email_verified;
    user.global_role = userDoc.global_role;
    user.fcm_tokens = userDoc.fcm_tokens;
    user.last_login_at = userDoc.last_login_at;
    return user;
  }

  async insert(user: User): Promise<User> {
    const createdUser = new this.userModel({
      email: user.email,
      password_hash: user.password_hash,
      full_name: user.full_name,
    });
    const savedUser = await createdUser.save();
    return this.toDomain(savedUser);
  }

  async findAll(): Promise<User[]> {
    const users = await this.userModel.find().exec();
    return users.map((u) => this.toDomain(u));
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).exec();
    return user ? this.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email }).exec();
    return user ? this.toDomain(user) : null;
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    const updated = await this.userModel
      .findByIdAndUpdate(id, userData, { new: true })
      .exec();
    return updated ? this.toDomain(updated) : null;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.userModel.deleteOne({ _id: id }).exec();
    return result.deletedCount === 1;
  }
}
