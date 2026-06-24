# WikiForge — Dağıtım Kılavuzu

## Ortam Değişkenleri

### Backend (`backend/.env`)
| Değişken | Açıklama |
|----------|----------|
| `DATABASE_URL` | PostgreSQL bağlantı dizesi |
| `JWT_SECRET` | JWT imzalama anahtarı (GitHub Actions secret) |
| `PORT` | Yerel: `4985`, Railway production: `8080` |
| `FRONTEND_URL` | `https://wikiforge.vercel.app` |

### Frontend (`frontend/.env.local`)
| Değişken | Açıklama |
|----------|----------|
| `NEXT_PUBLIC_API_URL` | `https://wikiforge-backend-production.up.railway.app/api` |

### Opsiyonel Entegrasyonlar (`.env.example`)
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` — e-posta bildirimleri
- `OPENAI_API_KEY` — gelecek AI özet özelliği
- `SAML_ENTITY_ID` — kurumsal SSO (uzun vade)

## Railway
- Postgres: `POSTGRES_USER=wikiforge`, `POSTGRES_PASSWORD=<rastgele>`, `POSTGRES_DB=wikiforge`
- Backend: `DATABASE_URL`, `JWT_SECRET`, `PORT=8080`, `FRONTEND_URL=https://wikiforge.vercel.app`

## Vercel
- Framework: Next.js, root: `frontend/`
- `NEXT_PUBLIC_API_URL=https://wikiforge-backend-production.up.railway.app/api`

## Canlı URL'ler
- 🌐 Frontend (Vercel): `https://wikiforge.vercel.app`
- 🎛️ Backend API (Railway): `https://wikiforge-backend-production.up.railway.app/api`

## Demo
- E-posta: `demo@wikiforge.com.tr` / `demo123456`
- Herkese açık wiki: `/p/urun-yol-haritasi-2026`
