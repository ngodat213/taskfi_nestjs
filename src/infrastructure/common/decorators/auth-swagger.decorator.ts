import { applyDecorators, HttpCode, HttpStatus, Type } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiBearerAuth,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  ErrorResponseDto,
  UnauthorizedErrorResponseDto,
} from '@/infrastructure/controllers/auth/dto/auth-response.dto';

interface AuthEndpointOptions {
  summary: string;
  responseType: Type<unknown>;
  responseDesc: string;
  badRequestType?: Type<unknown>;
  badRequestDesc?: string;
  isProtected?: boolean;
  status?: HttpStatus;
}

export function AuthEndpoint(
  options: AuthEndpointOptions,
): ReturnType<typeof applyDecorators> {
  const decorators = [
    ApiOperation({ summary: options.summary }),
    ApiResponse({
      status: options.status ?? HttpStatus.OK,
      description: options.responseDesc,
      type: options.responseType,
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ErrorResponseDto,
    }),
    HttpCode(options.status ?? HttpStatus.OK),
  ];

  if (options.badRequestType !== undefined) {
    decorators.push(
      ApiBadRequestResponse({
        description: options.badRequestDesc ?? 'Bad Request',
        type: options.badRequestType,
      }),
    );
  }

  if (options.isProtected === true) {
    decorators.push(
      ApiBearerAuth(),
      ApiUnauthorizedResponse({
        description: 'Unauthorized',
        type: UnauthorizedErrorResponseDto,
      }),
    );
  }

  return applyDecorators(...decorators);
}
