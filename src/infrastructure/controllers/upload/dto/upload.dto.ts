import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({
    example:
      'https://res.cloudinary.com/demo/image/upload/v1/taskfi_uploads/abc.png',
  })
  url!: string;

  @ApiProperty({ example: 'taskfi_uploads/abc' })
  publicId!: string;
}
