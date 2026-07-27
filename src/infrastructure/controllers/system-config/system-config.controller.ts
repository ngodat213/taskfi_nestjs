import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/register-fcm/fcm-error-response.dto';
import { UpdateSystemConfigDto } from '@/infrastructure/controllers/system-config/dto/request/update-system-config.dto';
import { SystemConfigResponseDto } from '@/infrastructure/controllers/system-config/dto/response/system-config-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { GetSystemConfigUseCase } from '@/usecases/system-config/get-system-config/get-system-config.usecase';
import { UpdateSystemConfigUseCase } from '@/usecases/system-config/update-system-config/update-system-config.usecase';

@ApiTags('System Config')
@Controller('system-config')
@UseGuards(JwtAuthGuard) // Can be extended with SuperAdminGuard later
export class SystemConfigController {
  constructor(
    @Inject(UsecasesProxyModule.GET_SYSTEM_CONFIG_PROXY)
    private readonly getSystemConfigUseCase: GetSystemConfigUseCase,
    @Inject(UsecasesProxyModule.UPDATE_SYSTEM_CONFIG_PROXY)
    private readonly updateSystemConfigUseCase: UpdateSystemConfigUseCase,
  ) {}

  @Get(':key')
  @AuthEndpoint({
    summary: 'Get system configuration by key',
    responseType: SystemConfigResponseDto,
    responseDesc: 'Returns the system configuration',
    isProtected: true,
  })
  async getConfig(@Param('key') key: string): Promise<SystemConfigResponseDto> {
    const config = await this.getSystemConfigUseCase.execute(key);
    // If not found and not WORKSPACE_DEFAULTS (which has fallback), return empty object
    return {
      key: config?.key ?? key,
      value: config?.value ?? {},
      description: config?.description,
      createdAt: config?.createdAt,
      updatedAt: config?.updatedAt,
    };
  }

  @Put(':key')
  @AuthEndpoint({
    summary: 'Update system configuration by key',
    responseType: SystemConfigResponseDto,
    responseDesc: 'System configuration updated successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  async updateConfig(
    @Param('key') key: string,
    @Body() dto: UpdateSystemConfigDto,
  ): Promise<SystemConfigResponseDto> {
    const config = await this.updateSystemConfigUseCase.execute(
      key,
      dto.value,
      dto.description,
    );

    return {
      key: config.key,
      value: config.value,
      description: config.description,
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  }
}
