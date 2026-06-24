# WikiForge — Kapanış Dokümantasyonu (Narrator)

## Ne inşa edildi?
WikiForge, Typeform'un konuşma tadında form deneyimini temel alan; her planda ücretsiz koşullu mantık,
KVKK uyumlu yanıt kasası ve gerçek zamanlı dönüşüm hunisi analitiği ile farklılaşan, Türkiye odaklı,
tam kapsamlı (anti-MVP) bir form & anket SaaS ürünüdür.

## Build döngüsü kararları
1. **Titan seçimi:** Typeform (Valuator: `VALIDATION_PASSED`). Form/anket dikeyi fabrika geçmişinde
   ele alınmamıştı → çeşitlilik kuralı sağlandı.
2. **Stack:** NestJS + Prisma + PostgreSQL (backend), Next.js App Router + Tailwind + shadcn tarzı (frontend).
3. **Tasarım:** Stitch API'den canlı üretilen "Studio Indigo" sistemi. Önceki projelerden farklılaşmak
   için **açık tema öncelikli** + **Inter** tipografi seçildi (sprintforge koyu + Manrope idi).
4. **Mimari mutasyonlar koda işlendi:**
   - `logic-jumps` modülü plan kısıtı olmadan açık (#1).
   - `pageSessions.anonymize` + `audit-logs` (#2).
   - `pageSessions.funnel` + `dashboard.analytics` (#3).
5. **Monetizasyon:** 3 katman (abonelik / kredi cüzdanı + özellik duvarları / kurumsal) tam kodlandı.
6. **Kalite kapısı:** Backend build + unit test + frontend build + canlı integration (Postgres) geçti.

## Doğrulanan canlı akışlar
- Migration + idempotent seed; demo `demo@wikiforge.com.tr / demo123456`.
- Public form fetch/submit; funnel drop-off; KVKK reddi; premium tip duvarı.

## Sonraki adımlar
Bkz. ROADMAP.md (ödeme tahsilatı, SMTP, sürükle-bırak builder, webhook/SSO).

## Canlı erişim (provisioning sonrası)
- Frontend (Vercel): `https://wikiforge.vercel.app`
- Backend API (Railway): `https://wikiforge-backend-production.up.railway.app/api`
