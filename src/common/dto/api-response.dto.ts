export class ApiResponseDto<T> {
  success: boolean;
  message?: string;
  errorCode?: string;
  validationErrors?: Record<string, string[]>;
  data?: T;
  details?: unknown;

  constructor(partial: Partial<ApiResponseDto<T>>) {
    Object.assign(this, partial);
  }
}
