export class Media {
  id!: string;
  publicId!: string;
  url!: string;
  originalName?: string;
  resourceType!: string;
  format?: string;
  width?: number;
  height?: number;
  bytes!: number;
  duration?: number;
  folder?: string;
  uploadedBy!: string;
  status!: 'PENDING' | 'USED';
  createdAt?: Date;
  updatedAt?: Date;
}
