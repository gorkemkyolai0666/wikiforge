# WikiForge — Monetizasyon Stratejisi

## Kısa Vade: Abonelik Katmanları (0–6 ay)
| Plan | Fiyat | Sayfa Limiti | Aylık Okuyucu Oturumu |
|------|-------|--------------|----------------------|
| Ücretsiz | ₺0 | 10 sayfa | 500 |
| Pro | ₺590/ay | 100 sayfa | 10.000 |
| Kurumsal | ₺1.890/ay | Sınırsız | 100.000 |

Kod mimarisi: `Organization.planTier`, `maxPages`, `monthlySessionLimit` alanları + plan kapıları.

## Orta Vade: Kullanım Bazlı Kredi (6–18 ay)
- Aylık oturum kotası aşıldığında `sessionCredits` cüzdanından düşüm
- Ek kredi paketleri: 1.000 oturum = ₺99
- API: `POST /settings/credits` (admin)

## Uzun Vade: Kurumsal Lisans (18+ ay)
- Ekip yönetimi + SSO (SAML hazır entegrasyon noktası)
- Gelişmiş veri analitiği lisansı (cross-workspace raporlama)
- API erişimi + webhook'lar
- Özel deployment (VPC) teklifi

## Gelir Projeksiyonu (12 ay)
- 500 Pro × ₺590 = ₺295.000/ay
- 50 Kurumsal × ₺1.890 = ₺94.500/ay
- Kredi satışları: ~₺30.000/ay
