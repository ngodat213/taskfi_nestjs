import { Role } from '@/domain/model/role';

export interface IRoleRepository {
  insert(role: Role): Promise<Role>;
  findAll(): Promise<Role[]>;
  findById(id: string): Promise<Role | null>;
  findByName(name: string): Promise<Role | null>;
  update(id: string, role: Partial<Role>): Promise<Role | null>;
  deleteById(id: string): Promise<boolean>;
}
