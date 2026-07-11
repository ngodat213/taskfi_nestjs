import * as bcrypt from 'bcrypt';

import { Injectable } from '@nestjs/common';

import { IBcryptService } from '@/domain/config/bcrypt.interface';

@Injectable()
export class BcryptService implements IBcryptService {
  private readonly saltRounds = 10;

  async hash(data: string): Promise<string> {
    return await bcrypt.hash(data, this.saltRounds);
  }

  async compare(data: string, encrypted: string): Promise<boolean> {
    return await bcrypt.compare(data, encrypted);
  }
}
