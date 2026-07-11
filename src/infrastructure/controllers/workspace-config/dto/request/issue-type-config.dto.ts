import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class IssueTypeConfigDto {
  @ApiProperty({ description: 'The name of the issue type', example: 'Task' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'The icon identifier or URL for the issue type',
    example: 'mdi-check-circle',
    required: false,
  })
  @IsString()
  @IsOptional()
  icon?: string;
}
