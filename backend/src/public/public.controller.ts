import { Controller, Get, Post, Body, Param, HttpCode } from '@nestjs/common';
import { PublicService } from './public.service';
import { TrackSessionDto, TrackFunnelDto } from './dto/track-session.dto';

@Controller('public/pages')
export class PublicController {
  constructor(private readonly service: PublicService) {}

  @Get(':slug')
  getPage(@Param('slug') slug: string) {
    return this.service.getPage(slug);
  }

  @Post(':slug/funnel')
  @HttpCode(200)
  trackFunnel(@Param('slug') slug: string, @Body() dto: TrackFunnelDto) {
    return this.service.trackFunnel(slug, dto);
  }

  @Post(':slug/track')
  @HttpCode(201)
  trackSession(@Param('slug') slug: string, @Body() dto: TrackSessionDto) {
    return this.service.trackSession(slug, dto);
  }
}
