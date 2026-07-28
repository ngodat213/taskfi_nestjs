import { Response } from 'express';
import { I18nContext } from 'nestjs-i18n';

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { ApiResponseDto } from '@/common/dto/api-response.dto';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorCode = 'internal_error';

    // Set a more appropriate default error code based on the exception type if possible
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      if (status === HttpStatus.UNAUTHORIZED) {
        errorCode = 'unauthorized';
      }
      if (status === HttpStatus.BAD_REQUEST) {
        errorCode = 'bad_request';
      }
      if (status === HttpStatus.FORBIDDEN) {
        errorCode = 'forbidden';
      }
      if (status === HttpStatus.NOT_FOUND) {
        errorCode = 'not_found';
      }
    }

    let validationErrors: Record<string, string[]> | undefined;
    let errorKey: string | undefined;

    const i18n = I18nContext.current();

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const res = exceptionResponse as Record<string, unknown>;
        message = typeof res.message === 'string' ? res.message : message;
        errorCode = typeof res.error === 'string' ? res.error : errorCode;
        errorKey = typeof res.errorKey === 'string' ? res.errorKey : undefined;

        if (Array.isArray(res.message) && status === HttpStatus.BAD_REQUEST) {
          message = 'Validation failed';
          errorCode = 'validation_error';
          errorKey = 'validation_error';
          const errs: Record<string, string[]> = {};

          const errors = res.message as string[];
          errors.forEach((err) => {
            const translated =
              i18n && typeof err === 'string' && err.includes('.')
                ? String(i18n.t(err))
                : err;
            const parts = translated.split(' ');
            const field = parts[0];
            if (errs[field] === undefined) {
              errs[field] = [];
            }
            errs[field].push(translated);
          });
          validationErrors = errs;
        }
      } else if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // Attempt to translate the message if it looks like an i18n key and set errorKey
    if (typeof message === 'string' && message.includes('.')) {
      if (errorKey === undefined) {
        errorKey = message;
      }
      if (i18n) {
        message = String(i18n.t(message));
      }
    }

    const errorResponse = new ApiResponseDto({
      success: false,
      statusCode: status,
      message,
      errorCode,
      errorKey,
      validationErrors,
      details:
        process.env.NODE_ENV !== 'production'
          ? (exception as Error).stack
          : undefined,
    });

    response.status(status).json(errorResponse);
  }
}
