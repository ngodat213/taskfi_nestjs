import { Request } from 'express';

export interface RequestWithUser extends Request {
  user: {
    id: string;
    email: string;
    exp?: number;
    token?: string;
    wp?: Record<string, number>;
    pp?: Record<string, number>;
  };
}
