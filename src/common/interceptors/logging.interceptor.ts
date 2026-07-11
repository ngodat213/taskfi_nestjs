import { Request, Response } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method;
    const url = request.url;
    const body = request.body as unknown;
    const query = request.query;
    const params = request.params;
    const now = Date.now();

    let bodyToLog: unknown = body;
    // Don't log huge objects if they exist
    if (
      bodyToLog !== null &&
      bodyToLog !== undefined &&
      typeof bodyToLog === 'object' &&
      Object.keys(bodyToLog).length > 20
    ) {
      bodyToLog = '[Large Object]';
    }

    this.logger.log(
      `[Request] ${method} ${url} - Params: ${JSON.stringify(params)} - Query: ${JSON.stringify(query)} - Body: ${JSON.stringify(bodyToLog)}`,
    );

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse<Response>();
        const delay = Date.now() - now;
        this.logger.log(
          `[Response] ${method} ${url} ${response.statusCode} - ${delay}ms`,
        );
      }),
      catchError((error: unknown) => {
        const delay = Date.now() - now;

        let status = 500;
        let message = 'Internal server error';
        let stack: string | undefined;

        if (error instanceof HttpException) {
          status = error.getStatus();
          message = error.message;
          stack = error.stack;
        } else if (error instanceof Error) {
          message = error.message;
          stack = error.stack;
        }

        this.logger.error(
          `[Error] ${method} ${url} ${status} - ${delay}ms - ${message}`,
          stack,
        );
        return throwError(() => error);
      }),
    );
  }
}
