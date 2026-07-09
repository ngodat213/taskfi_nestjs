import { Module } from '@nestjs/common';
import { CloudinaryService } from '@/infrastructure/services/cloudinary/cloudinary.service';
import { EnvironmentConfigModule } from '@/infrastructure/config/environment-config/environment-config.module';

@Module({
  imports: [EnvironmentConfigModule],
  providers: [CloudinaryService],
  exports: [CloudinaryService],
})
export class CloudinaryModule {}
