import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function daysAgo(days: number, hour = 11, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  const demoEmail = 'demo@wikiforge.com.tr';

  const org = await prisma.organization.upsert({
    where: { id: 'org-wikiforge-demo' },
    update: {},
    create: {
      id: 'org-wikiforge-demo',
      name: 'Teknoloji Wiki Merkezi A.Ş.',
      slug: 'teknoloji-wiki',
      address: 'Maslak Mah. Büyükdere Cad. No:255, Sarıyer / İstanbul',
      phone: '0212 555 42 00',
      email: 'merhaba@wikiforge.com.tr',
      planTier: 'pro',
      maxPages: 100,
      monthlySessionLimit: 10000,
      sessionCredits: 480,
      sessionsThisMonth: 842,
      brandingRemoved: true,
      analyticsEnabled: true,
    },
  });

  const passwordHash = await bcrypt.hash('demo123456', 12);

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: { email: demoEmail, password: passwordHash, name: 'Ayşe Yılmaz', role: 'admin' },
  });
  const editorUser = await prisma.user.upsert({
    where: { email: 'editor@wikiforge.com.tr' },
    update: {},
    create: { email: 'editor@wikiforge.com.tr', password: passwordHash, name: 'Emre Demir', role: 'editor' },
  });
  const analystUser = await prisma.user.upsert({
    where: { email: 'analist@wikiforge.com.tr' },
    update: {},
    create: { email: 'analist@wikiforge.com.tr', password: passwordHash, name: 'Selin Arslan', role: 'analyst' },
  });
  const viewerUser = await prisma.user.upsert({
    where: { email: 'izleyici@wikiforge.com.tr' },
    update: {},
    create: { email: 'izleyici@wikiforge.com.tr', password: passwordHash, name: 'Can Öztürk', role: 'viewer' },
  });

  for (const [u, role, joined] of [
    [demoUser, 'admin', 200],
    [editorUser, 'editor', 140],
    [analystUser, 'analyst', 90],
    [viewerUser, 'viewer', 25],
  ] as const) {
    await prisma.teamMember.upsert({
      where: { organizationId_userId: { organizationId: org.id, userId: u.id } },
      update: {},
      create: { organizationId: org.id, userId: u.id, role, joinedAt: daysAgo(joined) },
    });
  }

  const parentPage = await prisma.page.upsert({
    where: { id: 'page-urun-dok' },
    update: {},
    create: {
      id: 'page-urun-dok',
      organizationId: org.id,
      createdById: demoUser.id,
      title: 'Ürün Dokümantasyonu',
      description: 'Ürün ekibinin merkezi bilgi alanı',
      slug: 'urun-dokumantasyonu',
      status: 'published',
      icon: '📚',
      themeColor: '#5B21B6',
      excerpt: 'Ürün yol haritası, teknik kararlar ve ekip süreçleri.',
      kvkkRequired: true,
      retentionDays: 365,
      viewCount: 128,
    },
  });

  const roadmapPage = await prisma.page.upsert({
    where: { id: 'page-roadmap' },
    update: {},
    create: {
      id: 'page-roadmap',
      organizationId: org.id,
      createdById: editorUser.id,
      parentPageId: parentPage.id,
      title: 'Ürün Yol Haritası 2026',
      description: 'Q1-Q4 hedefleri ve kilometre taşları',
      slug: 'urun-yol-haritasi-2026',
      status: 'published',
      icon: '🗺️',
      themeColor: '#5B21B6',
      excerpt: '2026 yılı ürün stratejisi ve öncelikler.',
      kvkkRequired: true,
      kvkkConsentText: 'Okuma verilerimin KVKK kapsamında işlenmesine onay veriyorum.',
      retentionDays: 365,
      viewCount: 96,
    },
  });

  const blocks = [
    { id: 'blk-r-h1', type: 'heading1' as const, content: '2026 Ürün Yol Haritası', position: 0 },
    { id: 'blk-r-p1', type: 'paragraph' as const, content: 'Bu doküman, teknoloji ekibimizin 2026 yılı önceliklerini ve kilometre taşlarını tanımlar.', position: 1 },
    { id: 'blk-r-h2', type: 'heading2' as const, content: 'Q1: Temel Altyapı', position: 2 },
    { id: 'blk-r-b1', type: 'bullet' as const, content: 'Mikroservis mimarisine geçiş tamamlanacak', position: 3 },
    { id: 'blk-r-b2', type: 'bullet' as const, content: 'CI/CD pipeline %99 uptime hedefi', position: 4 },
    { id: 'blk-r-h2b', type: 'heading2' as const, content: 'Q2: Kullanıcı Deneyimi', position: 5 },
    { id: 'blk-r-b3', type: 'bullet' as const, content: 'Yeni dashboard tasarımı canlıya alınacak', position: 6 },
    { id: 'blk-r-call', type: 'callout' as const, content: '⚠️ Kritik: KVKK uyumluluk denetimi Mart ayında tamamlanmalı.', position: 7 },
    { id: 'blk-r-code', type: 'code' as const, content: 'npm run deploy && npm run health-check', position: 8 },
  ];

  for (const b of blocks) {
    await prisma.block.upsert({
      where: { id: b.id },
      update: {},
      create: { ...b, pageId: roadmapPage.id },
    });
  }

  const decision = await prisma.decision.upsert({
    where: { id: 'dec-arch-001' },
    update: {},
    create: {
      id: 'dec-arch-001',
      organizationId: org.id,
      pageId: roadmapPage.id,
      title: 'ADR-001: PostgreSQL → Neon Serverless Geçişi',
      description: 'Üretim veritabanını Neon serverless Postgres\'e taşıma kararı.',
      status: 'in_review',
    },
  });

  const editorMember = await prisma.teamMember.findUnique({
    where: { organizationId_userId: { organizationId: org.id, userId: editorUser.id } },
  });
  const demoMember = await prisma.teamMember.findUnique({
    where: { organizationId_userId: { organizationId: org.id, userId: demoUser.id } },
  });

  if (editorMember) {
    await prisma.approvalStep.upsert({
      where: { decisionId_teamMemberId: { decisionId: decision.id, teamMemberId: editorMember.id } },
      update: {},
      create: {
        id: 'appr-001',
        decisionId: decision.id,
        teamMemberId: editorMember.id,
        stepOrder: 0,
        status: 'approved',
        comment: 'Performans testleri olumlu, onaylıyorum.',
        decidedAt: daysAgo(2),
      },
    });
  }
  if (demoMember) {
    await prisma.approvalStep.upsert({
      where: { decisionId_teamMemberId: { decisionId: decision.id, teamMemberId: demoMember.id } },
      update: {},
      create: {
        id: 'appr-002',
        decisionId: decision.id,
        teamMemberId: demoMember.id,
        stepOrder: 1,
        status: 'pending',
        comment: '',
      },
    });
  }

  const sessionSeeds = [
    { id: 'sess-1', email: 'okuyucu1@example.com', scroll: 100, time: 245, days: 1 },
    { id: 'sess-2', email: 'okuyucu2@example.com', scroll: 75, time: 180, days: 2 },
    { id: 'sess-3', email: 'okuyucu3@example.com', scroll: 50, time: 92, days: 3 },
  ];

  for (const s of sessionSeeds) {
    await prisma.pageSession.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        pageId: roadmapPage.id,
        status: 'completed',
        readerEmail: s.email,
        kvkkConsent: true,
        scrollDepthPercent: s.scroll,
        timeOnPageSec: s.time,
        completedAt: daysAgo(s.days),
        engagements: {
          create: [
            { blockId: 'blk-r-h1', dwellTimeMs: 3200 },
            { blockId: 'blk-r-p1', dwellTimeMs: 8500 },
            { blockId: 'blk-r-h2', dwellTimeMs: 4100 },
          ],
        },
      },
    });
  }

  const funnelStages = ['viewed', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100', 'engaged'] as const;
  let fi = 0;
  for (const stage of funnelStages) {
    for (let i = 0; i < (6 - fi) * 8; i += 1) {
      await prisma.funnelEvent.create({
        data: {
          pageId: roadmapPage.id,
          sessionId: `demo-session-${i}`,
          stage,
          createdAt: daysAgo(Math.floor(i / 3)),
        },
      });
    }
    fi += 1;
  }

  await prisma.auditLog.createMany({
    data: [
      {
        organizationId: org.id,
        userId: demoUser.id,
        action: 'page.created',
        entityType: 'Page',
        entityId: roadmapPage.id,
        metadata: JSON.stringify({ title: roadmapPage.title }),
        createdAt: daysAgo(30),
      },
      {
        organizationId: org.id,
        userId: editorUser.id,
        action: 'decision.created',
        entityType: 'Decision',
        entityId: decision.id,
        metadata: JSON.stringify({ title: decision.title }),
        createdAt: daysAgo(5),
      },
    ],
    skipDuplicates: true,
  });

  console.log('WikiForge seed tamamlandı.');
  console.log(`Demo: ${demoEmail} / demo123456`);
  console.log(`Herkese açık sayfa: /p/${roadmapPage.slug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
