export interface IFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

export interface IUploadResponse {
  publicId: string;
  url: string;
  originalName?: string;
  resourceType: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  duration?: number;
  folder?: string;
}

export interface IUploadService {
  uploadImage(file: IFile, folder?: string): Promise<IUploadResponse>;
  deleteImage(publicId: string): Promise<void>;
}
