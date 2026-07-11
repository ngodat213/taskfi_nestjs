import { OmitType } from '@nestjs/swagger';

import { GetIssuesQueryDto } from '@/infrastructure/controllers/issue/dto/request/get-issues-query.dto';

export class GetIssueStatsQueryDto extends OmitType(GetIssuesQueryDto, [
  'page',
  'limit',
] as const) {}
