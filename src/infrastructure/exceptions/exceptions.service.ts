import { I18nContext } from 'nestjs-i18n';

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import {
  IException,
  IFormatExceptionMessage,
} from '@/domain/exceptions/exceptions.interface';

@Injectable()
export class ExceptionsService implements IException {
  private translateMessage(message?: string): string | undefined {
    if (message === undefined || message === null || message === '') {
      return message;
    }
    const i18n = I18nContext.current();
    if (i18n) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return i18n.t(message as any);
    }
    return message;
  }
  badRequestException(data: IFormatExceptionMessage): never {
    throw new BadRequestException({
      ...data,
      errorKey: data.message,
      message: this.translateMessage(data.message),
    });
  }
  internalServerErrorException(data?: IFormatExceptionMessage): never {
    throw new InternalServerErrorException(
      data
        ? {
            ...data,
            errorKey: data.message,
            message: this.translateMessage(data.message),
          }
        : undefined,
    );
  }
  forbiddenException(data?: IFormatExceptionMessage): never {
    throw new ForbiddenException(
      data
        ? {
            ...data,
            errorKey: data.message,
            message: this.translateMessage(data.message),
          }
        : undefined,
    );
  }
  unauthorizedException(data?: IFormatExceptionMessage): never {
    throw new UnauthorizedException(
      data
        ? {
            ...data,
            errorKey: data.message,
            message: this.translateMessage(data.message),
          }
        : undefined,
    );
  }
  notFoundException(data?: IFormatExceptionMessage): never {
    throw new NotFoundException(
      data
        ? {
            ...data,
            errorKey: data.message,
            message: this.translateMessage(data.message),
          }
        : undefined,
    );
  }
  conflictException(data?: IFormatExceptionMessage): never {
    throw new ConflictException(
      data
        ? {
            ...data,
            errorKey: data.message,
            message: this.translateMessage(data.message),
          }
        : undefined,
    );
  }
  tooManyRequestsException(data?: IFormatExceptionMessage): never {
    throw new InternalServerErrorException({
      ...data,
      message:
        this.translateMessage(
          data?.message !== undefined && data.message !== ''
            ? data.message
            : 'auth.error.TOO_MANY_REQUESTS',
        ) !== undefined &&
        this.translateMessage(
          data?.message !== undefined && data.message !== ''
            ? data.message
            : 'auth.error.TOO_MANY_REQUESTS',
        ) !== ''
          ? this.translateMessage(
              data?.message !== undefined && data.message !== ''
                ? data.message
                : 'auth.error.TOO_MANY_REQUESTS',
            )
          : 'Too many requests',
    });
  }
}
