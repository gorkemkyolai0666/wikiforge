import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrisma = {
    organization: { findFirst: jest.fn() },
    page: { count: jest.fn(), findMany: jest.fn() },
    pageSession: { count: jest.fn(), groupBy: jest.fn(), findMany: jest.fn(), aggregate: jest.fn() },
    decision: { count: jest.fn() },
    teamMember: { count: jest.fn() },
    auditLog: { findMany: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DashboardService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    jest.clearAllMocks();
  });

  it('should return dashboard stats with completion rate', async () => {
    mockPrisma.organization.findFirst.mockResolvedValue({
      planTier: 'pro',
      analyticsEnabled: true,
      sessionsThisMonth: 842,
      monthlySessionLimit: 10000,
      sessionCredits: 480,
    });
    mockPrisma.page.count
      .mockResolvedValueOnce(8)
      .mockResolvedValueOnce(5);
    mockPrisma.pageSession.count
      .mockResolvedValueOnce(200)
      .mockResolvedValueOnce(180);
    mockPrisma.teamMember.count.mockResolvedValue(4);
    mockPrisma.decision.count.mockResolvedValue(3);

    const stats = await service.getStats();

    expect(stats).toMatchObject({
      totalPages: 8,
      publishedPages: 5,
      totalSessions: 200,
      completedSessions: 180,
      completionRate: 90,
      teamSize: 4,
      totalDecisions: 3,
      sessionsThisMonth: 842,
      organization: { planTier: 'pro', analyticsEnabled: true },
    });
  });
});
