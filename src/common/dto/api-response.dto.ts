export class ApiResponseDto<T> {
  success: boolean;
  statusCode?: number;
  message?: string;
  errorCode?: string;
  errorKey?: string;
  validationErrors?: Record<string, string[]>;
  data?: T;
  details?: unknown;

  constructor(partial: Partial<ApiResponseDto<T>>) {
    Object.assign(this, partial);
  }
}
