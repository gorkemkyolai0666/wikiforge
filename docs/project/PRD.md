# WikiForge — Ürün Gereksinim Dokümanı (PRD)

## 1. Özet
**WikiForge**, Notion'un evrimsel bir varyantıdır: Türkiye pazarındaki teknoloji şirketleri, ürün ekipleri,
mühendislik organizasyonları ve kurumsal bilgi çalışanları için tasarlanmış, KVKK uyumlu **kurumsal bilgi
merkezi & wiki platformudur**. Ürün, Notion'un temel operasyonel mekaniğini (sayfa hiyerarşisi, blok
editörü, ekip alanları, herkese açık wiki sayfaları) korur; ancak üç yüksek değerli mutasyonla onun
bilinen kısıtlarını çözer.

## 2. Hedef Kitle
- **Birincil**: 10–500 kişilik Türk SaaS ve teknoloji şirketlerinin ürün/mühendislik ekipleri
- **İkincil**: Kurumsal bilgi yönetimi (KM) departmanları ve danışmanlık firmaları
- **Üçüncül**: KVKK uyumlu dokümantasyon gerektiren regüle sektörler (fintech, sağlık teknolojisi)

## 3. Çözülen Çekirdek Problemler
1. **Notion karar kaydı ve onay iş akışlarını yerleşik sunmuyor** — ekipler kararları dağınık sayfalarda tutuyor.
2. **Notion doküman analitiğini (okuyucu ısı haritası, scroll derinliği) Enterprise plana kilitliyor.**
3. **Notion'un KVKK uyumlu veri yönetimi ve otomatik PII redaksiyonu yetersiz** — Türk regülasyonu için ek araçlar gerekiyor.

## 4. Üç Fonksiyonel Mutasyon
### Mutasyon 1 — Yerleşik Karar Kaydı + Onay İş Akışları (tüm planlar)
- Karar kartları: önerildi → incelemede → onaylandı/reddedildi pipeline.
- Çok adımlı onay: ekip üyelerine atanabilir onay adımları, yorum ve zaman damgası.
- Wiki sayfasına bağlanabilir karar referansları.

### Mutasyon 2 — Gerçek Zamanlı Doküman Etkileşim Analitiği (tüm planlar)
- Blok düzeyinde okuma süresi (dwell time) ve scroll derinliği ısı haritası.
- Sayfa hunisi: görüntüleme → %25 → %50 → %75 → %100 → etkileşim.
- Dashboard'da en çok/ az okunan bloklar ve ortalama okuma süresi.

### Mutasyon 3 — KVKK Uyumlu Veri Kasası
- Saklama politikaları, değiştirilemez denetim izi, tek tık PII anonimleştirme.
- Otomatik redaksiyon kuralları (e-posta, telefon, TC kimlik desenleri).
- Okuyucu oturumları için KVKK onay kapısı.

## 5. Kapsam (Tam Sürüm)
- Çok rollü kimlik doğrulama (admin/editor/analyst/viewer), JWT.
- Wiki sayfası CRUD + hiyerarşi (parent/child) + yayın durumu.
- Blok editörü (11 tip: başlık, paragraf, liste, alıntı, kod, callout, ayırıcı, toggle).
- Karar kaydı CRUD + onay adımları yönetimi.
- Herkese açık wiki sayfası (`/p/[slug]`): okuma + huni takibi + KVKK onayı.
- Okuyucu oturumu yönetimi, anonimleştirme, CSV dışa aktarma.
- Gösterge paneli + analitik + KVKK denetim izi.
- 3 katmanlı abonelik + kullanım bazlı oturum kredisi.

## 6. Görsel Kimlik
Stitch API canlı üretimi — **"Scholar Violet"**: Deep Violet (#5B21B6) + stone/zinc nötrleri,
Inter + Source Serif Pro, açık-öncelikli + koyu mod. Stripe/Linear kalibresinde wiki estetiği.

## 7. Demo
- Hesap: `demo@wikiforge.com.tr` / `demo123456`
- Herkese açık sayfa: `/p/urun-yol-haritasi-2026`
