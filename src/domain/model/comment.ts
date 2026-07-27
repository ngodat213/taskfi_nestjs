import { User } from '@/domain/model/user';

export class Comment {
  id?: string;
  issueId!: string;
  userId!: string;
  user?: Partial<User>;
  body!: string;
  createdAt?: Date;
  updatedAt?: Date;
}
