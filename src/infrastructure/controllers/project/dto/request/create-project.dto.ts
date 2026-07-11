import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({ example: 'TASK' })
  @IsString()
  @IsNotEmpty()
  key!: string;
  @ApiProperty({ example: 'Task Management System' })
  @IsString()
  @IsNotEmpty()
  name!: string;
  @ApiProperty({ example: 'SOFTWARE', required: false })
  @IsString()
  @IsOptional()
  projectType?: string;
}
