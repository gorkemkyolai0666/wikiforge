import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { PlanTier } from '@prisma/client';

const PLAN_CATALOG: Record<
  PlanTier,
  {
    label: string;
    maxPages: number;
    monthlySessionLimit: number;
    seats: number;
    monthlyPrice: number;
    brandingRemoved: boolean;
    analyticsEnabled: boolean;
    features: string[];
  }
> = {
  free: {
    label: 'Ücretsiz',
    maxPages: 10,
    monthlySessionLimit: 500,
    seats: 1,
    monthlyPrice: 0,
    brandingRemoved: false,
    analyticsEnabled: true,
    features: [
      '10 wiki sayfası',
      'Karar kaydı + onay iş akışları',
      'Blok ısı haritası analitiği',
      'KVKK onay kutusu',
    ],
  },
  pro: {
    label: 'Pro',
    maxPages: 100,
    monthlySessionLimit: 10000,
    seats: 10,
    monthlyPrice: 590,
    brandingRemoved: true,
    analyticsEnabled: true,
    features: [
      '100 wiki sayfası',
      'Aylık 10.000 okuyucu oturumu + kredi paketleri',
      'Sayfa hunisi analitiği',
      'Marka kaldırma',
      'KVKK denetim izi & anonimleştirme',
    ],
  },
  business: {
    label: 'Kurumsal',
    maxPages: 500,
    monthlySessionLimit: 100000,
    seats: 50,
    monthlyPrice: 1890,
    brandingRemoved: true,
    analyticsEnabled: true,
    features: [
      '500 wiki sayfası',
      'Aylık 100.000 okuyucu oturumu',
      'Ekip yönetimi & roller',
      'Gelişmiş veri analitiği lisansı',
      'API erişimi (yakında)',
    ],
  },
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    const org = await this.prisma.organization.findFirst();
    if (!org) throw new NotFoundException('Organizasyon kaydı bulunamadı');

    const [pages, teamMembers, sessions] = await Promise.all([
      this.prisma.page.count({ where: { organizationId: org.id } }),
      this.prisma.teamMember.count({ where: { organizationId: org.id } }),
      this.prisma.pageSession.count({ where: { page: { organizationId: org.id } } }),
    ]);

    return {
      organization: org,
      usage: {
        pages,
        teamMembers,
        sessions,
        pageLimit: org.maxPages,
        sessionsThisMonth: org.sessionsThisMonth,
        monthlySessionLimit: org.monthlySessionLimit,
        sessionCredits: org.sessionCredits,
      },
      plans: Object.entries(PLAN_CATALOG).map(([key, value]) => ({ tier: key, ...value })),
      currentPlan: { tier: org.planTier, ...PLAN_CATALOG[org.planTier] },
    };
  }

  async update(dto: UpdateSettingsDto) {
    const org = await this.prisma.organization.findFirst();
    if (!org) throw new NotFoundException('Organizasyon kaydı bulunamadı');

    const data: UpdateSettingsDto & {
      maxPages?: number;
      monthlySessionLimit?: number;
      analyticsEnabled?: boolean;
      brandingRemoved?: boolean;
    } = { ...dto };

    if (dto.planTier && dto.planTier !== org.planTier) {
      const plan = PLAN_CATALOG[dto.planTier];
      data.maxPages = plan.maxPages;
      data.monthlySessionLimit = plan.monthlySessionLimit;
      data.analyticsEnabled = plan.analyticsEnabled;
      data.brandingRemoved = plan.brandingRemoved;
    }

    return this.prisma.organization.update({ where: { id: org.id }, data });
  }

  async addCredits(amount: number) {
    const org = await this.prisma.organization.findFirst();
    if (!org) throw new NotFoundException('Organizasyon kaydı bulunamadı');
    const updated = await this.prisma.organization.update({
      where: { id: org.id },
      data: { sessionCredits: { increment: amount } },
    });
    return { sessionCredits: updated.sessionCredits };
  }
}
