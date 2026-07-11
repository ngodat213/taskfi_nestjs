export class Workspace {
  id?: string;
  name!: string;
  ownerId!: string;
  description?: string;
  logoUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
