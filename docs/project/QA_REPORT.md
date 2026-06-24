# WikiForge QA Raporu (Yerel Kalite Kapısı)

## Pre-flight Doğrulama
| Kontrol | Komut | Sonuç |
|---------|-------|-------|
| Backend derleme | `npm run build` (backend) | ✅ Başarılı |
| Backend unit testleri | `npm test` | ✅ 2/2 geçti |
| Frontend derleme | `next build` | ✅ 14 rota üretildi |
| DB migration | `prisma migrate deploy` | ✅ init uygulandı |
| Seed (idempotent) | `prisma db seed` | ✅ Türkçe demo veri |
| Entegrasyon (canlı) | `tests/integration.sh` | ✅ health/login/dashboard/pages/public |

## Mutasyon Doğrulamaları (canlı API)
- ✅ Public yanıt gönderimi (`POST /public/pages/:slug/submit`).
- ✅ Dönüşüm hunisi drop-off tespiti (`GET /pageSessions/funnel`) — en büyük bırakma noktası doğru raporlandı (%50 erişim).
- ✅ KVKK zorunluluğu — onaysız gönderim 400 ile reddedildi.
- ✅ Soru tipi duvarı — dosya/ödeme tipleri ücretsiz planda engellenir.

## HTTP Sözleşme Kontrolleri
- `POST /auth/login` → `@HttpCode(200)` ✓
- `POST /auth/register` → 201 (varsayılan) ✓
- `POST /settings/credits`, `/pageSessions/:id/anonymize`, `/blocks/reorder` → `@HttpCode(200)` ✓
- Global prefix `/api` ✓, `GET /api/health` ✓, CORS wildcard en üstte ✓.

## Erişilebilirlik (WCAG)
- Tüm primary butonlar koyu indigo zemin üzerinde beyaz metin (yüksek kontrast).
- Açık/koyu tema CSS değişkenleri AA kontrast hedefiyle ayarlandı.
- Etkileşimli öğelerde `aria-label`, klavye ile gezinme (form akışında Enter ile ilerleme).
