import { IsArray, IsBoolean, IsInt, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FunnelStage } from '@prisma/client';

class BlockEngagementDto {
  @IsString()
  blockId: string;

  @IsInt()
  dwellTimeMs: number;
}

export class TrackSessionDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsBoolean()
  kvkkConsent?: boolean;

  @IsOptional()
  @IsInt()
  scrollDepthPercent?: number;

  @IsOptional()
  @IsInt()
  timeOnPageSec?: number;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlockEngagementDto)
  engagements: BlockEngagementDto[];
}

export class TrackFunnelDto {
  @IsString()
  sessionId: string;

  stage: FunnelStage;
}
