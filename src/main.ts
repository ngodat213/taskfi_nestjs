import { I18nValidationExceptionFilter, I18nValidationPipe } from 'nestjs-i18n';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from '@/app.module';
import { AllExceptionsFilter } from '@/common/filters/all-exceptions.filter';
import { LoggingInterceptor } from '@/common/interceptors/logging.interceptor';
import { ResponseSanitizerInterceptor } from '@/common/interceptors/response-sanitizer.interceptor';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.setGlobalPrefix('api/v1');

  const config = new DocumentBuilder()
    .setTitle('TaskFi API')
    .setDescription('TaskFi API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const documentFactory = (): OpenAPIObject =>
    SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, documentFactory);

  app.useGlobalPipes(
    new I18nValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new ResponseSanitizerInterceptor(),
    new TransformInterceptor(),
  );

  // Note: I18nValidationExceptionFilter should be added before AllExceptionsFilter if we want it to catch validation exceptions first, or after?
  // NestJS processes filters from bottom to top in terms of order (or left to right, actually last added catches first if they match same).
  // Actually, I18nValidationExceptionFilter specifically catches I18nValidationException.
  app.useGlobalFilters(
    new AllExceptionsFilter(),
    new I18nValidationExceptionFilter({ detailedErrors: false }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');

  const appUrl = await app.getUrl();
  Logger.log(`Application is running on: ${appUrl}`, 'Bootstrap');
  Logger.log(`Swagger docs available at: ${appUrl}/api/v1/docs`, 'Bootstrap');
}

void bootstrap();
