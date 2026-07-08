export class PaginationDto<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;

  constructor(partial: Partial<PaginationDto<T>>) {
    Object.assign(this, partial);
  }
}
