import { HttpCode, HttpStatus, Type, applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiExtraModels, getSchemaPath } from '@nestjs/swagger';

import { PaginationDto } from '@/common/dto/pagination.dto';
import { ErrorResponseDto } from '@/infrastructure/controllers/common/dto/error-response.dto';
import { UnauthorizedErrorResponseDto } from '@/infrastructure/controllers/common/dto/unauthorized-error-response.dto';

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
  notFoundType?: Type<unknown>;
  notFoundDesc?: string;
  forbiddenType?: Type<unknown>;
  forbiddenDesc?: string;
  conflictType?: Type<unknown>;
  conflictDesc?: string;
  unauthorizedType?: Type<unknown>;
  unauthorizedDesc?: string;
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

  if (options.notFoundType !== undefined) {
    decorators.push(
      ApiNotFoundResponse({
        description: options.notFoundDesc ?? 'Not Found',
        type: options.notFoundType,
      }),
    );
  }

  if (options.forbiddenType !== undefined) {
    decorators.push(
      ApiForbiddenResponse({
        description: options.forbiddenDesc ?? 'Forbidden',
        type: options.forbiddenType,
      }),
    );
  }

  if (options.conflictType !== undefined) {
    decorators.push(
      ApiConflictResponse({
        description: options.conflictDesc ?? 'Conflict',
        type: options.conflictType,
      }),
    );
  }

  if (options.unauthorizedType !== undefined) {
    decorators.push(
      ApiUnauthorizedResponse({
        description: options.unauthorizedDesc ?? 'Unauthorized',
        type: options.unauthorizedType,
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
