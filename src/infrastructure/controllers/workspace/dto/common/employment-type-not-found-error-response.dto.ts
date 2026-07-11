import { ApiProperty } from '@nestjs/swagger';

export class EmploymentTypeNotFoundErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Employment type not found' })
  message!: string;

  @ApiProperty({ example: 'employment_type_not_found' })
  errorCode!: string;
}
