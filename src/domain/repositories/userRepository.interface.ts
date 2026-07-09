import { User } from '@/domain/model/user';

export interface IUserRepository {
  insert(user: User): Promise<User>;
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByIds(ids: string[]): Promise<User[]>;
  findByEmail(email: string): Promise<User | null>;
  update(id: string, user: Partial<User>): Promise<User | null>;
  removeTeamFromUsers(teamId: string): Promise<void>;
  deleteById(id: string): Promise<boolean>;
}
