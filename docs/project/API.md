# WikiForge API Referansı

Taban URL: `${NEXT_PUBLIC_API_URL}` (örn. `http://localhost:4985/api`). Global prefix: `/api`.
Korumalı uçlar `Authorization: Bearer <token>` gerektirir.

## Auth
| Metot | Yol | Açıklama | Status |
|-------|-----|----------|--------|
| POST | `/auth/register` | Kayıt | 201 |
| POST | `/auth/login` | Giriş | 200 |
| GET | `/auth/me` | Profil | 200 |

## Health
| GET | `/health` | Sağlık kontrolü |

## Forms (korumalı)
| GET | `/forms` | Liste |
| GET | `/forms/:id` | Detay (sorular+mantık) |
| POST | `/forms` | Oluştur (201) |
| POST | `/forms/:id/duplicate` | Çoğalt (201) |
| PATCH | `/forms/:id` | Güncelle (durum/ayarlar) |
| DELETE | `/forms/:id` | Sil |

## Questions (korumalı)
| GET | `/blocks?formId=` | Forma ait sorular |
| POST | `/blocks` | Oluştur (201) |
| POST | `/blocks/reorder` | Sırala (200) |
| PATCH | `/blocks/:id` | Güncelle |
| DELETE | `/blocks/:id` | Sil |

## Logic Jumps (korumalı) — her planda açık
| GET | `/logic-jumps?formId=` | Liste |
| POST | `/logic-jumps` | Oluştur (201) |
| PATCH | `/logic-jumps/:id` | Güncelle |
| DELETE | `/logic-jumps/:id` | Sil |

## Responses (korumalı)
| GET | `/pageSessions?formId=` | Yanıtlar |
| GET | `/pageSessions/funnel?formId=` | Dönüşüm hunisi |
| GET | `/pageSessions/export?formId=` | CSV verisi |
| GET | `/pageSessions/:id` | Detay |
| POST | `/pageSessions/:id/anonymize` | KVKK anonimleştir (200) |
| DELETE | `/pageSessions/:id` | Sil |

## Dashboard / Settings / Team / Audit (korumalı)
| GET | `/dashboard/stats` | Özet metrikler |
| GET | `/dashboard/analytics` | Huni + zaman serisi (Pro+) |
| GET | `/settings` | Plan & kullanım |
| PATCH | `/settings` | Güncelle (plan değişimi) |
| POST | `/settings/credits` | Kredi ekle (200) |
| GET | `/team-members` | Ekip |
| GET | `/audit-logs` | Denetim izi |

## Public (auth'suz)
| GET | `/public/pages/:slug` | Yayınlanmış form |
| POST | `/public/pages/:slug/submit` | Yanıt gönder (201) |

### Örnek: yanıt gönderimi
```bash
curl -X POST $API/public/pages/urun-yol-haritasi-2026/submit \
  -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","kvkkConsent":true,"engagements":[{"questionId":"...","value":"5"}]}'
```
