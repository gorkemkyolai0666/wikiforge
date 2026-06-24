import { IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { DecisionStatus } from '@prisma/client';

export class CreateDecisionDto {
  @IsUUID()
  organizationId: string;

  @IsOptional()
  @IsUUID()
  pageId?: string;

  @IsString()
  @MinLength(2)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(DecisionStatus)
  status?: DecisionStatus;
}
