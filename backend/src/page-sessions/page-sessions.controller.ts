import {
  Controller, Get, Post, Delete, Param, Query, UseGuards, HttpCode,
} from '@nestjs/common';
import { PageSessionsService } from './page-sessions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('page-sessions')
@UseGuards(JwtAuthGuard)
export class PageSessionsController {
  constructor(private readonly service: PageSessionsService) {}

  @Get()
  findAll(@Query('pageId') pageId?: string) {
    return this.service.findAll(pageId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post(':id/anonymize')
  @HttpCode(200)
  anonymize(@Param('id') id: string) {
    return this.service.anonymize(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
