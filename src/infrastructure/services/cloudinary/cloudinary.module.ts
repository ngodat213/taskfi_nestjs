import { Module } from '@nestjs/common';

import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';
import { CloudinaryService } from '@/infrastructure/services/cloudinary/cloudinary.service';

@Module({
  imports: [EnvironmentConfigModule],
  providers: [CloudinaryService],
  exports: [CloudinaryService],
})
export class CloudinaryModule {}
