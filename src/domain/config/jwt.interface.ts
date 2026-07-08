export interface IJwtServicePayload {
  userId: string;
  email: string;
  roles?: string[];
}

export interface IJwtService {
  checkToken(token: string, secret?: string): Promise<IJwtServicePayload>;
  createToken(
    payload: IJwtServicePayload,
    secret: string,
    expiresIn: string,
  ): string;
  decodeToken(token: string): unknown;
}
