import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({
    example:
      'https://res.cloudinary.com/demo/image/upload/v1/taskfi_uploads/abc.png',
  })
  url!: string;

  @ApiProperty({ example: 'taskfi_uploads/abc' })
  publicId!: string;

  @ApiProperty({ example: 'screenshot.png', required: false })
  originalName?: string;

  @ApiProperty({ example: 'image' })
  resourceType!: string;

  @ApiProperty({ example: 'png', required: false })
  format?: string;

  @ApiProperty({ example: 800, required: false })
  width?: number;

  @ApiProperty({ example: 600, required: false })
  height?: number;

  @ApiProperty({ example: 102400 })
  bytes!: number;

  @ApiProperty({ example: 10.5, required: false })
  duration?: number;

  @ApiProperty({ example: 'taskfi_uploads', required: false })
  folder?: string;
}
