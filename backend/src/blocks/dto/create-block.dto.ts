import { IsEnum, IsInt, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { BlockType } from '@prisma/client';

export class CreateBlockDto {
  @IsUUID()
  pageId: string;

  @IsEnum(BlockType)
  type: BlockType;

  @IsString()
  @MinLength(1)
  content: string;

  @IsOptional()
  @IsInt()
  position?: number;
}
