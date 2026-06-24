import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApprovalStatus } from '@prisma/client';

export class ReviewApprovalDto {
  @IsUUID()
  stepId: string;

  @IsEnum(ApprovalStatus)
  status: ApprovalStatus;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class AddApprovalStepDto {
  @IsUUID()
  decisionId: string;

  @IsUUID()
  teamMemberId: string;

  stepOrder?: number;
}
