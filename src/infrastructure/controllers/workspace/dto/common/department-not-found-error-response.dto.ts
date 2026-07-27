import { ApiProperty } from '@nestjs/swagger';

export class DepartmentNotFoundErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Department not found' })
  message!: string;

  @ApiProperty({ example: 'department_not_found' })
  errorCode!: string;
}
