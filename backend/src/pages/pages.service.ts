import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

function slugify(input: string): string {
  const map: Record<string, string> = {
    ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
    Ç: 'c', Ğ: 'g', İ: 'i', Ö: 'o', Ş: 's', Ü: 'u',
  };
  return input
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => map[c] ?? c)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'sayfa';
}

@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.page.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        organization: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        parentPage: { select: { id: true, title: true } },
        _count: { select: { blocks: true, sessions: true, decisions: true, childPages: true } },
      },
    });
  }

  tree() {
    return this.prisma.page.findMany({
      where: { parentPageId: null },
      orderBy: { title: 'asc' },
      include: {
        childPages: {
          orderBy: { title: 'asc' },
          include: { _count: { select: { blocks: true } } },
        },
        _count: { select: { blocks: true } },
      },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.page.findUnique({
      where: { id },
      include: {
        organization: { select: { id: true, name: true, brandingRemoved: true } },
        blocks: { orderBy: { position: 'asc' } },
        decisions: { include: { approvalSteps: { include: { teamMember: { include: { user: true } } } } } },
        childPages: { select: { id: true, title: true, slug: true, status: true, icon: true } },
        _count: { select: { sessions: true } },
      },
    });
    if (!item) throw new NotFoundException('Sayfa bulunamadı');
    return item;
  }

  private async enforcePageLimit(organizationId: string) {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) return;
    const count = await this.prisma.page.count({ where: { organizationId } });
    if (count >= org.maxPages) {
      throw new ForbiddenException(
        `${org.planTier.toUpperCase()} planınızın sayfa limitine (${org.maxPages}) ulaştınız. Planınızı yükseltin.`,
      );
    }
  }

  private async uniqueSlug(base: string): Promise<string> {
    const root = slugify(base);
    let candidate = root;
    let n = 1;
    // eslint-disable-next-line no-await-in-loop
    while (await this.prisma.page.findUnique({ where: { slug: candidate } })) {
      candidate = `${root}-${n}`;
      n += 1;
    }
    return candidate;
  }

  async create(dto: CreatePageDto) {
    await this.enforcePageLimit(dto.organizationId);
    const slug = await this.uniqueSlug(dto.slug || dto.title);
    const page = await this.prisma.page.create({ data: { ...dto, slug } });
    await this.prisma.auditLog.create({
      data: {
        organizationId: dto.organizationId,
        userId: dto.createdById ?? null,
        action: 'page.created',
        entityType: 'Page',
        entityId: page.id,
        metadata: JSON.stringify({ title: page.title }),
      },
    });
    return page;
  }

  async update(id: string, dto: UpdatePageDto) {
    const existing = await this.findOneBare(id);
    const data: UpdatePageDto & { slug?: string } = { ...dto };
    if (dto.slug && dto.slug !== existing.slug) {
      data.slug = await this.uniqueSlug(dto.slug);
    }
    const page = await this.prisma.page.update({ where: { id }, data });
    if (dto.status && dto.status !== existing.status) {
      await this.prisma.auditLog.create({
        data: {
          organizationId: existing.organizationId,
          action: `page.${dto.status}`,
          entityType: 'Page',
          entityId: id,
          metadata: JSON.stringify({ title: page.title }),
        },
      });
    }
    return page;
  }

  async duplicate(id: string) {
    const src = await this.prisma.page.findUnique({
      where: { id },
      include: { blocks: { orderBy: { position: 'asc' } } },
    });
    if (!src) throw new NotFoundException('Sayfa bulunamadı');
    await this.enforcePageLimit(src.organizationId);
    const slug = await this.uniqueSlug(`${src.title}-kopya`);
    const clone = await this.prisma.page.create({
      data: {
        organizationId: src.organizationId,
        createdById: src.createdById,
        parentPageId: src.parentPageId,
        title: `${src.title} (Kopya)`,
        description: src.description,
        slug,
        status: 'draft',
        icon: src.icon,
        themeColor: src.themeColor,
        excerpt: src.excerpt,
        kvkkRequired: src.kvkkRequired,
        kvkkConsentText: src.kvkkConsentText,
        retentionDays: src.retentionDays,
      },
    });
    for (const block of src.blocks) {
      // eslint-disable-next-line no-await-in-loop
      await this.prisma.block.create({
        data: {
          pageId: clone.id,
          type: block.type,
          content: block.content,
          position: block.position,
        },
      });
    }
    return clone;
  }

  async remove(id: string) {
    const existing = await this.findOneBare(id);
    const page = await this.prisma.page.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        organizationId: existing.organizationId,
        action: 'page.deleted',
        entityType: 'Page',
        entityId: id,
        metadata: JSON.stringify({ title: existing.title }),
      },
    });
    return page;
  }

  async funnel(pageId: string) {
    const grouped = await this.prisma.funnelEvent.groupBy({
      by: ['stage'],
      where: { pageId },
      _count: { _all: true },
    });
    const stages = ['viewed', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100', 'engaged'];
    const counts = Object.fromEntries(stages.map((s) => [s, 0]));
    for (const g of grouped) {
      counts[g.stage] = g._count._all;
    }
    const viewed = counts.viewed || 1;
    const dropOff = stages.slice(1).map((stage) => ({
      stage,
      count: counts[stage],
      rate: Math.round((counts[stage] / viewed) * 100),
    }));
    return { pageId, counts, dropOff, conversionRate: Math.round((counts.engaged / viewed) * 100) };
  }

  async heatmap(pageId: string) {
    const blocks = await this.prisma.block.findMany({
      where: { pageId },
      orderBy: { position: 'asc' },
      include: {
        engagements: { select: { dwellTimeMs: true } },
      },
    });
    return blocks.map((b) => {
      const total = b.engagements.reduce((s, e) => s + e.dwellTimeMs, 0);
      const avg = b.engagements.length ? Math.round(total / b.engagements.length) : 0;
      return {
        blockId: b.id,
        type: b.type,
        content: b.content.slice(0, 80),
        position: b.position,
        viewCount: b.engagements.length,
        avgDwellTimeMs: avg,
      };
    });
  }

  private async findOneBare(id: string) {
    const item = await this.prisma.page.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Sayfa bulunamadı');
    return item;
  }
}
