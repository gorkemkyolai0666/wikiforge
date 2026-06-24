import { Type } from 'class-transformer';
import {
  IsArray, IsBoolean, IsEmail, IsInt, IsOptional, IsString, ValidateNested,
} from 'class-validator';

export class AnswerInputDto {
  @IsString()
  questionId!: string;

  @IsOptional()
  @IsString()
  value?: string;
}

export class TrackSessionDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsBoolean()
  kvkkConsent?: boolean;

  @IsOptional()
  @IsInt()
  timeOnPageSec?: number;

  @IsOptional()
  @IsString()
  source?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerInputDto)
  engagements!: AnswerInputDto[];
}
