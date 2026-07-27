import { Module } from '@nestjs/common';

import { JwtTokenService } from '@/infrastructure/services/jwt.service';

@Module({
  providers: [JwtTokenService],
  exports: [JwtTokenService],
})
export class JwtTokenModule {}
