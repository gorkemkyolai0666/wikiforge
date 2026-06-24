import { IsEnum, IsInt, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { PageStatus } from '@prisma/client';

export class CreatePageDto {
  @IsUUID()
  organizationId: string;

  @IsOptional()
  @IsUUID()
  createdById?: string;

  @IsOptional()
  @IsUUID()
  parentPageId?: string;

  @IsString()
  @MinLength(2)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsEnum(PageStatus)
  status?: PageStatus;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  themeColor?: string;

  @IsOptional()
  @IsString()
  excerpt?: string;

  @IsOptional()
  kvkkRequired?: boolean;

  @IsOptional()
  @IsString()
  kvkkConsentText?: string;

  @IsOptional()
  @IsInt()
  retentionDays?: number;
}
