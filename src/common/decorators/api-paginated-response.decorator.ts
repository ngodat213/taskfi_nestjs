import { Type, applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

import { PaginationDto } from '@/common/dto/pagination.dto';

export const ApiPaginatedResponse = <TModel extends Type<unknown>>(
  model: TModel,
): ReturnType<typeof applyDecorators> => {
  return applyDecorators(
    ApiExtraModels(PaginationDto, model),
    ApiOkResponse({
      description: 'Successfully received paginated response',
      schema: {
        allOf: [
          { $ref: getSchemaPath(PaginationDto) },
          {
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
            },
          },
        ],
      },
    }),
  );
};
