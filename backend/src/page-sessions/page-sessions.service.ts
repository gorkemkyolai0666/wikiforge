import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PageSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(pageId?: string) {
    return this.prisma.pageSession.findMany({
      where: pageId ? { pageId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        page: { select: { id: true, title: true, slug: true } },
        engagements: { include: { block: { select: { id: true, type: true, content: true } } } },
      },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.pageSession.findUnique({
      where: { id },
      include: {
        page: true,
        engagements: { include: { block: true } },
      },
    });
    if (!item) throw new NotFoundException('Okuyucu oturumu bulunamadı');
    return item;
  }

  async anonymize(id: string) {
    const session = await this.findOne(id);
    if (session.anonymized) {
      throw new ForbiddenException('Bu oturum zaten anonimleştirilmiş.');
    }
    const updated = await this.prisma.pageSession.update({
      where: { id },
      data: {
        anonymized: true,
        readerEmail: '',
        metadata: JSON.stringify({ anonymizedAt: new Date().toISOString() }),
      },
    });
    await this.prisma.auditLog.create({
      data: {
        organizationId: session.page.organizationId,
        action: 'session.anonymized',
        entityType: 'PageSession',
        entityId: id,
        metadata: JSON.stringify({ pageId: session.pageId }),
      },
    });
    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.pageSession.delete({ where: { id } });
  }
}
