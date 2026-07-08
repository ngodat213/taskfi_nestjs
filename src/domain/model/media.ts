export class Media {
  id!: string;
  url!: string;
  publicId!: string;
  status!: 'PENDING' | 'USED';
  userId!: string;
  createdAt?: Date;
  updatedAt?: Date;
}
