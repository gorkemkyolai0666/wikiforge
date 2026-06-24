import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const org = await this.prisma.organization.findFirst();

    const [totalPages, publishedPages, totalSessions, completedSessions, teamSize, totalDecisions] =
      await Promise.all([
        this.prisma.page.count(),
        this.prisma.page.count({ where: { status: 'published' } }),
        this.prisma.pageSession.count(),
        this.prisma.pageSession.count({ where: { status: 'completed' } }),
        this.prisma.teamMember.count(),
        this.prisma.decision.count(),
      ]);

    const completionRate =
      totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

    return {
      totalPages,
      publishedPages,
      totalSessions,
      completedSessions,
      completionRate,
      teamSize,
      totalDecisions,
      sessionsThisMonth: org?.sessionsThisMonth ?? 0,
      monthlySessionLimit: org?.monthlySessionLimit ?? 0,
      sessionCredits: org?.sessionCredits ?? 0,
      organization: org ? { planTier: org.planTier, analyticsEnabled: org.analyticsEnabled } : null,
    };
  }

  async getAnalytics() {
    const org = await this.prisma.organization.findFirst();
    if (org && !org.analyticsEnabled) {
      throw new ForbiddenException(
        'Gelişmiş analitik yalnızca Pro ve Kurumsal planlarda kullanılabilir. Planınızı yükseltin.',
      );
    }

    const [sessionsByStatus, topPages, recentSessions, recentAuditLogs, timeAgg] =
      await Promise.all([
        this.prisma.pageSession.groupBy({ by: ['status'], _count: { _all: true } }),
        this.prisma.page.findMany({
          orderBy: { viewCount: 'desc' },
          take: 5,
          select: { id: true, title: true, slug: true, status: true, viewCount: true },
        }),
        this.prisma.pageSession.findMany({
          orderBy: { createdAt: 'desc' },
          take: 60,
          select: { createdAt: true },
        }),
        this.prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { user: { select: { name: true, email: true } } },
        }),
        this.prisma.pageSession.aggregate({
          _avg: { timeOnPageSec: true, scrollDepthPercent: true },
          where: { timeOnPageSec: { not: null } },
        }),
      ]);

    const days: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const count = recentSessions.filter((r) => r.createdAt.toISOString().slice(0, 10) === key).length;
      days.push({ date: key, count });
    }

    return {
      sessionsByStatus: sessionsByStatus.map((g) => ({ status: g.status, count: g._count._all })),
      topPages,
      sessionsByDay: days,
      avgTimeOnPageSec: Math.round(timeAgg._avg.timeOnPageSec ?? 0),
      avgScrollDepthPercent: Math.round(timeAgg._avg.scrollDepthPercent ?? 0),
      recentAuditLogs,
    };
  }
}
