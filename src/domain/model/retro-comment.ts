import { User } from '@/domain/model/user';

export class RetroComment {
  id?: string;
  itemId!: string;
  content!: string;
  authorId!: string;
  author?: Partial<User>;
  createdAt?: Date;
  updatedAt?: Date;
}
