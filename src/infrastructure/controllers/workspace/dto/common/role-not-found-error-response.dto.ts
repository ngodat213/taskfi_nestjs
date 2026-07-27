import { ApiProperty } from '@nestjs/swagger';

export class RoleNotFoundErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Role not found' })
  message!: string;

  @ApiProperty({ example: 'role_not_found' })
  errorCode!: string;
}
