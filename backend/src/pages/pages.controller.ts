import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, HttpCode,
} from '@nestjs/common';
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('pages')
@UseGuards(JwtAuthGuard)
export class PagesController {
  constructor(private readonly service: PagesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('tree')
  tree() {
    return this.service.tree();
  }

  @Get('funnel')
  funnel(@Query('pageId') pageId: string) {
    return this.service.funnel(pageId);
  }

  @Get('heatmap')
  heatmap(@Query('pageId') pageId: string) {
    return this.service.heatmap(pageId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreatePageDto) {
    return this.service.create(dto);
  }

  @Post(':id/duplicate')
  @HttpCode(201)
  duplicate(@Param('id') id: string) {
    return this.service.duplicate(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePageDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
