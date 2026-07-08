import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiResponseDto } from '@/common/dto/api-response.dto';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorCode = 'internal_error';
    let validationErrors: Record<string, string[]> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const res = exceptionResponse as Record<string, unknown>;
        message = typeof res.message === 'string' ? res.message : message;
        errorCode = typeof res.error === 'string' ? res.error : errorCode;

        if (Array.isArray(res.message) && status === HttpStatus.BAD_REQUEST) {
          message = 'Validation failed';
          errorCode = 'validation_error';
          const errs: Record<string, string[]> = {};

          const errors = res.message as string[];
          errors.forEach((err) => {
            const parts = err.split(' ');
            const field = parts[0];
            if (errs[field] === undefined) {
              errs[field] = [];
            }
            errs[field].push(err);
          });
          validationErrors = errs;
        }
      } else if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const errorResponse = new ApiResponseDto({
      success: false,
      message,
      errorCode,
      validationErrors,
      details:
        process.env.NODE_ENV !== 'production'
          ? (exception as Error).stack
          : undefined,
    });

    response.status(status).json(errorResponse);
  }
}
