import { HttpCode, HttpStatus, Type, applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiExtraModels, getSchemaPath } from '@nestjs/swagger';

import { PaginationDto } from '@/common/dto/pagination.dto';
import { ErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/error-response.dto';
import { UnauthorizedErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/unauthorized-error-response.dto';

interface AuthEndpointOptions {
  summary: string;
  responseType?:
    | Type<unknown>
    | [Type<unknown>]
    | string
    | ((...args: unknown[]) => unknown);
  responseDesc: string;
  badRequestType?: Type<unknown>;
  badRequestDesc?: string;
  isProtected?: boolean;
  status?: HttpStatus;
  isPaginated?: boolean;
}

export function AuthEndpoint(
  options: AuthEndpointOptions,
): ReturnType<typeof applyDecorators> {
  const decorators = [
    ApiOperation({ summary: options.summary }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      type: ErrorResponseDto,
    }),
    HttpCode(options.status ?? HttpStatus.OK),
  ];

  if (options.isPaginated === true && options.responseType !== undefined) {
    const rawType = Array.isArray(options.responseType)
      ? options.responseType[0]
      : options.responseType;
    decorators.push(
      ApiExtraModels(PaginationDto, rawType as (...args: unknown[]) => unknown),
      ApiResponse({
        status: options.status ?? HttpStatus.OK,
        description: options.responseDesc,
        schema: {
          allOf: [
            { $ref: getSchemaPath(PaginationDto) },
            {
              properties: {
                data: {
                  type: 'array',
                  items: {
                    $ref: getSchemaPath(rawType),
                  },
                },
              },
            },
          ],
        },
      }),
    );
  } else {
    decorators.push(
      ApiResponse({
        status: options.status ?? HttpStatus.OK,
        description: options.responseDesc,
        type: options.responseType as Type<unknown> | [Type<unknown>] | string,
      }),
    );
  }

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
