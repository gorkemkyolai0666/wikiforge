import { IsArray, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class BlockOrderItem {
  @IsUUID()
  id: string;

  position: number;
}

export class ReorderBlocksDto {
  @IsUUID()
  pageId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlockOrderItem)
  items: BlockOrderItem[];
}
