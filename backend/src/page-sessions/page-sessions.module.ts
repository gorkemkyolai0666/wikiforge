import { Module } from '@nestjs/common';
import { PageSessionsController } from './page-sessions.controller';
import { PageSessionsService } from './page-sessions.service';

@Module({
  controllers: [PageSessionsController],
  providers: [PageSessionsService],
  exports: [PageSessionsService],
})
export class PageSessionsModule {}
