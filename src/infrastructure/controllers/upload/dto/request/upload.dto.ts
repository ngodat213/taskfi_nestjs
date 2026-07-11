import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({
    example:
      'https://res.cloudinary.com/demo/image/upload/v1/taskfi_uploads/abc.png',
  })
  url!: string;

  @ApiProperty({ example: 'taskfi_uploads/abc' })
  publicId!: string;

  @ApiProperty({ example: 'image' })
  resourceType!: string;

  @ApiProperty({ example: 'png' })
  format!: string;

  @ApiProperty({ example: 800 })
  width!: number;

  @ApiProperty({ example: 600 })
  height!: number;

  @ApiProperty({ example: 102400 })
  bytes!: number;

  @ApiProperty({ example: 10.5, required: false })
  duration?: number;

  @ApiProperty({ example: 'taskfi_uploads', required: false })
  folder?: string;
}
