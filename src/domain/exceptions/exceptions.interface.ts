export interface IFormatExceptionMessage {
  message: string;
  detail?: string;
  error?: string;
  args?: Record<string, unknown>;
}

export interface IException {
  badRequestException(data: IFormatExceptionMessage): never;
  internalServerErrorException(data?: IFormatExceptionMessage): never;
  forbiddenException(data?: IFormatExceptionMessage): never;
  unauthorizedException(data?: IFormatExceptionMessage): never;
  notFoundException(data?: IFormatExceptionMessage): never;
  conflictException(data?: IFormatExceptionMessage): never;
  tooManyRequestsException(data?: IFormatExceptionMessage): never;
}
