import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TrackSessionDto } from './dto/track-session.dto';
import { TrackFunnelDto } from './dto/track-session.dto';

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async getPage(slug: string) {
    const page = await this.prisma.page.findUnique({
      where: { slug },
      include: {
        organization: { select: { name: true, brandingRemoved: true } },
        blocks: { orderBy: { position: 'asc' } },
      },
    });
    if (!page) throw new NotFoundException('Sayfa bulunamadı');
    if (page.status !== 'published') {
      throw new ForbiddenException('Bu sayfa şu anda herkese açık değil.');
    }
    return page;
  }

  async trackFunnel(slug: string, dto: TrackFunnelDto) {
    const page = await this.prisma.page.findUnique({ where: { slug } });
    if (!page) throw new NotFoundException('Sayfa bulunamadı');
    await this.prisma.funnelEvent.create({
      data: { pageId: page.id, sessionId: dto.sessionId, stage: dto.stage },
    });
    return { ok: true };
  }

  async trackSession(slug: string, dto: TrackSessionDto) {
    const page = await this.prisma.page.findUnique({
      where: { slug },
      include: { organization: true, blocks: true },
    });
    if (!page) throw new NotFoundException('Sayfa bulunamadı');
    if (page.status !== 'published') {
      throw new ForbiddenException('Bu sayfa şu anda herkese açık değil.');
    }

    if (page.kvkkRequired && !dto.kvkkConsent) {
      throw new BadRequestException('KVKK onayı zorunludur.');
    }

    const org = page.organization;
    let creditConsumed = false;
    if (org.sessionsThisMonth >= org.monthlySessionLimit) {
      if (org.sessionCredits <= 0) {
        throw new ForbiddenException(
          'Bu hesabın aylık okuyucu oturumu kotası ve kredisi tükendi.',
        );
      }
      creditConsumed = true;
    }

    const session = await this.prisma.pageSession.create({
      data: {
        pageId: page.id,
        status: 'completed',
        readerEmail: dto.email ?? '',
        kvkkConsent: dto.kvkkConsent ?? false,
        scrollDepthPercent: dto.scrollDepthPercent ?? 0,
        timeOnPageSec: dto.timeOnPageSec ?? null,
        source: dto.source ?? 'web',
        completedAt: new Date(),
        engagements: {
          create: (dto.engagements ?? [])
            .filter((e) => page.blocks.some((b) => b.id === e.blockId))
            .map((e) => ({ blockId: e.blockId, dwellTimeMs: e.dwellTimeMs })),
        },
      },
    });

    await this.prisma.page.update({
      where: { id: page.id },
      data: { viewCount: { increment: 1 } },
    });

    await this.prisma.organization.update({
      where: { id: org.id },
      data: {
        sessionsThisMonth: { increment: 1 },
        ...(creditConsumed ? { sessionCredits: { decrement: 1 } } : {}),
      },
    });

    if (dto.sessionId) {
      await this.prisma.funnelEvent.create({
        data: { pageId: page.id, sessionId: dto.sessionId, stage: 'engaged' },
      });
    }

    return {
      id: session.id,
      excerpt: page.excerpt,
      themeColor: page.themeColor,
    };
  }
}
