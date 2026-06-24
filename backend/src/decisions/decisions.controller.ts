import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, HttpCode,
} from '@nestjs/common';
import { DecisionsService } from './decisions.service';
import { CreateDecisionDto } from './dto/create-decision.dto';
import { UpdateDecisionDto } from './dto/update-decision.dto';
import { AddApprovalStepDto, ReviewApprovalDto } from './dto/review-approval.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('decisions')
@UseGuards(JwtAuthGuard)
export class DecisionsController {
  constructor(private readonly service: DecisionsService) {}

  @Get()
  findAll(@Query('organizationId') organizationId?: string) {
    return this.service.findAll(organizationId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateDecisionDto) {
    return this.service.create(dto);
  }

  @Post('approval-steps')
  @HttpCode(201)
  addApprovalStep(@Body() dto: AddApprovalStepDto) {
    return this.service.addApprovalStep(dto);
  }

  @Post('review')
  @HttpCode(200)
  review(@Body() dto: ReviewApprovalDto) {
    return this.service.reviewApproval(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDecisionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
