export class Comment {
  id?: string;
  issueId!: string;
  userId!: string;
  body!: string;
  createdAt?: Date;
  updatedAt?: Date;
}
