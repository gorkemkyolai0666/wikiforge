# WikiForge — Mimari

## Stack
- **Backend:** NestJS + Prisma + PostgreSQL (port 4985, prefix `/api`)
- **Frontend:** Next.js 14 App Router + TypeScript + Tailwind + shadcn/ui (port 3985)
- **Tasarım:** Stitch API "Scholar Violet" (#5148d7, Source Serif 4 + Inter)

## Modül Haritası
```
backend/src/
├── pages/          → Wiki sayfa CRUD, huni, ısı haritası
├── blocks/         → Blok editörü (11 tip)
├── decisions/      → Karar kaydı + onay adımları
├── page-sessions/  → Okuyucu oturumları + KVKK anonimleştirme
├── public/         → Auth'suz wiki okuma + huni/oturum takibi
├── dashboard/      → İstatistikler + analitik
├── settings/       → Plan katmanları + kredi cüzdanı
└── audit-logs/     → KVKK denetim izi
```

## Veri Akışı
1. Editör wiki sayfası + blokları oluşturur → `POST /api/pages`, `POST /api/blocks`
2. Sayfa yayınlanır → `PATCH /api/pages/:id { status: published }`
3. Okuyucu `/p/[slug]` açar → `GET /api/public/pages/:slug`
4. Scroll/huni olayları → `POST /api/public/pages/:slug/funnel`
5. Okuma tamamlanır → `POST /api/public/pages/:slug/track` (blok dwell time dahil)
6. Admin analitik görür → `GET /api/pages/heatmap`, `GET /api/pages/funnel`

## Demo Seed
- Org: Teknoloji Wiki Merkezi A.Ş.
- Sayfa: Ürün Yol Haritası 2026 (9 blok, 3 oturum, huni olayları)
- Karar: ADR-001 PostgreSQL → Neon (onay pipeline)
