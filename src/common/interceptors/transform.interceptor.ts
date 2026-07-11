import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { ApiResponseDto } from '@/common/dto/api-response.dto';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponseDto<T>
> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponseDto<T>> {
    return next.handle().pipe(
      map((data: unknown) => {
        if (data instanceof ApiResponseDto) {
          return data as ApiResponseDto<T>;
        }

        const res = (data as Record<string, unknown>) ?? {};
        const message =
          typeof res.message === 'string'
            ? res.message
            : 'Operation successful';

        // Check if data is a PaginationDto (has data, total, page)
        const isPagination =
          res.data !== undefined &&
          res.total !== undefined &&
          res.page !== undefined;

        const resultData =
          res.data !== undefined && !isPagination
            ? (res.data as T)
            : (data as T);

        return new ApiResponseDto<T>({
          success: true,
          data: resultData,
          message,
        });
      }),
    );
  }
}
