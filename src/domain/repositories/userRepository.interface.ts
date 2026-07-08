import { User } from '@/domain/model/user';

export interface IUserRepository {
  insert(user: User): Promise<User>;
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: string, user: Partial<User>): Promise<User | null>;
  deleteById(id: string): Promise<boolean>;
}
